from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import json
import subprocess
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

REPOS_BASE_PATH = Path("/app/repositories")
APPLICATION_REPO_PATH = REPOS_BASE_PATH / "application-repo"
DEVOPS_REPO_PATH = REPOS_BASE_PATH / "devops-repo"
CONFIG_FILE = ROOT_DIR / "applications_config.json"
TEMPLATES_DIR = ROOT_DIR / "templates"

ENVIRONMENTS = ["Dev", "Staging", "Prod"]
REGIONS = ["east1", "east2"]


def load_applications():
    """Load applications from config file"""
    if CONFIG_FILE.exists():
        with open(CONFIG_FILE, 'r') as f:
            config = json.load(f)
            return [app for app in config.get('applications', []) if app.get('enabled', True)]
    return []


def save_applications(applications):
    """Save applications to config file"""
    config = {"applications": applications}
    with open(CONFIG_FILE, 'w') as f:
        json.dump(config, f, indent=2)


def git_commit_and_push(repo_path: Path, commit_message: str) -> dict:
    """Commit and push changes to GitHub"""
    try:
        result = {"success": False, "message": "", "commands": []}
        
        os.chdir(repo_path)
        
        # Check if there are changes
        status = subprocess.run(
            ["git", "status", "--porcelain"],
            capture_output=True,
            text=True,
            timeout=10
        )
        
        if not status.stdout.strip():
            return {"success": True, "message": "No changes to commit", "commands": []}
        
        # Add all changes
        add_result = subprocess.run(
            ["git", "add", "."],
            capture_output=True,
            text=True,
            timeout=10
        )
        result["commands"].append(f"git add . -> {add_result.returncode}")
        
        # Commit changes
        commit_result = subprocess.run(
            ["git", "commit", "-m", commit_message],
            capture_output=True,
            text=True,
            timeout=10
        )
        result["commands"].append(f"git commit -> {commit_result.returncode}")
        
        # Push to GitHub
        push_result = subprocess.run(
            ["git", "push", "origin", "main"],
            capture_output=True,
            text=True,
            timeout=30
        )
        result["commands"].append(f"git push -> {push_result.returncode}")
        
        if push_result.returncode == 0:
            result["success"] = True
            result["message"] = "Changes pushed to GitHub successfully"
        else:
            result["message"] = f"Push failed: {push_result.stderr}"
        
        return result
        
    except subprocess.TimeoutExpired:
        return {"success": False, "message": "Git operation timed out", "commands": result.get("commands", [])}
    except Exception as e:
        return {"success": False, "message": f"Git error: {str(e)}", "commands": result.get("commands", [])}
    finally:
        os.chdir(ROOT_DIR)


def create_application_files(app_id, app_name):
    """Create directory structure and template files for new application"""
    errors = []
    created_files = []
    
    try:
        app_dir = APPLICATION_REPO_PATH / app_id
        app_dir.mkdir(parents=True, exist_ok=True)
        
        dockerfile_template = TEMPLATES_DIR / "dockerfile_template.txt"
        if dockerfile_template.exists():
            with open(dockerfile_template, 'r') as f:
                template_content = f.read()
            
            dockerfile_content = template_content.replace("{app_name}", app_name)
            dockerfile_path = app_dir / "Dockerfile"
            
            with open(dockerfile_path, 'w') as f:
                f.write(dockerfile_content)
            created_files.append(str(dockerfile_path))
        
        yaml_template = TEMPLATES_DIR / "yaml_template.txt"
        if yaml_template.exists():
            with open(yaml_template, 'r') as f:
                template_content = f.read()
            
            for region in REGIONS:
                yaml_content = template_content.replace("{app_id}", app_id).replace("{region}", region)
                yaml_path = DEVOPS_REPO_PATH / f"{app_id}.devops.{region}.yaml"
                
                with open(yaml_path, 'w') as f:
                    f.write(yaml_content)
                created_files.append(str(yaml_path))
        
        return created_files, errors
    
    except Exception as e:
        errors.append(str(e))
        return created_files, errors


class Application(BaseModel):
    id: str
    name: str
    display_name: str
    description: Optional[str] = None
    enabled: bool = True


class ApplicationCreate(BaseModel):
    id: str
    name: str
    display_name: str
    description: Optional[str] = None


class FileContentRequest(BaseModel):
    repo_type: str
    app_name: str
    file_name: str
    region: Optional[str] = None


class ConfigurationApplyRequest(BaseModel):
    repo_type: str
    applications: List[str]
    action_type: str
    existing_text: Optional[str] = None
    replacement_text: Optional[str] = None
    new_line: Optional[str] = None
    file_path: Optional[str] = None
    environment: str
    region: Optional[str] = None


class ChangeLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    repo_type: str
    applications: List[str]
    action_type: str
    files_modified: List[str]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str
    details: Optional[str] = None


@api_router.get("/")
async def root():
    return {"message": "DevOps Automation API"}


@api_router.get("/applications", response_model=List[Application])
async def get_applications():
    return load_applications()


@api_router.post("/applications", response_model=dict)
async def create_application(app: ApplicationCreate):
    applications = load_applications()
    
    if any(a['id'] == app.id for a in applications):
        raise HTTPException(status_code=400, detail=f"Application with ID '{app.id}' already exists")
    
    new_app = {
        "id": app.id,
        "name": app.name,
        "display_name": app.display_name,
        "description": app.description or f".NET application: {app.name}",
        "enabled": True
    }
    
    created_files, errors = create_application_files(app.id, app.name)
    
    if errors:
        return {
            "status": "partial",
            "message": "Application created with some errors",
            "application": new_app,
            "created_files": created_files,
            "errors": errors
        }
    
    applications.append(new_app)
    save_applications(applications)
    
    return {
        "status": "success",
        "message": f"Application '{app.display_name}' created successfully",
        "application": new_app,
        "created_files": created_files
    }


@api_router.delete("/applications/{app_id}")
async def delete_application(app_id: str):
    applications = load_applications()
    
    app_to_delete = next((a for a in applications if a['id'] == app_id), None)
    if not app_to_delete:
        raise HTTPException(status_code=404, detail=f"Application '{app_id}' not found")
    
    app_to_delete['enabled'] = False
    save_applications(applications)
    
    return {
        "status": "success",
        "message": f"Application '{app_id}' disabled successfully"
    }


@api_router.get("/environments")
async def get_environments():
    return {"environments": ENVIRONMENTS, "regions": REGIONS}


@api_router.post("/files/content")
async def get_file_content(request: FileContentRequest):
    try:
        if request.repo_type == "devops":
            if not request.region:
                raise HTTPException(status_code=400, detail="Region required for DevOps repo")
            file_path = DEVOPS_REPO_PATH / f"{request.app_name}.devops.{request.region}.yaml"
        else:
            file_path = APPLICATION_REPO_PATH / request.app_name / "Dockerfile"
        
        if not file_path.exists():
            raise HTTPException(status_code=404, detail=f"File not found: {file_path}")
        
        with open(file_path, 'r') as f:
            content = f.read()
        
        return {"file_path": str(file_path), "content": content}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/configurations/apply")
async def apply_configuration(config: ConfigurationApplyRequest):
    files_modified = []
    errors = []
    git_results = {"application_repo": None, "devops_repo": None}
    
    try:
        for app in config.applications:
            if config.repo_type == "devops":
                if config.region:
                    file_paths = [DEVOPS_REPO_PATH / f"{app}.devops.{config.region}.yaml"]
                else:
                    file_paths = [
                        DEVOPS_REPO_PATH / f"{app}.devops.east1.yaml",
                        DEVOPS_REPO_PATH / f"{app}.devops.east2.yaml"
                    ]
            else:
                file_paths = [APPLICATION_REPO_PATH / app / "Dockerfile"]
            
            for file_path in file_paths:
                try:
                    if not file_path.exists():
                        errors.append(f"File not found: {file_path}")
                        continue
                    
                    with open(file_path, 'r') as f:
                        content = f.read()
                    
                    if config.action_type == "replace":
                        if config.existing_text and config.replacement_text:
                            if config.existing_text in content:
                                content = content.replace(config.existing_text, config.replacement_text)
                                with open(file_path, 'w') as f:
                                    f.write(content)
                                files_modified.append(str(file_path))
                            else:
                                errors.append(f"Text not found in {file_path}")
                        else:
                            errors.append(f"Missing existing_text or replacement_text for {file_path}")
                    
                    elif config.action_type == "add":
                        if config.new_line:
                            content += "\n" + config.new_line
                            with open(file_path, 'w') as f:
                                f.write(content)
                            files_modified.append(str(file_path))
                        else:
                            errors.append(f"Missing new_line for {file_path}")
                
                except Exception as e:
                    errors.append(f"Error processing {file_path}: {str(e)}")
        
        # Auto-sync to GitHub
        if files_modified:
            apps_list = ", ".join(config.applications)
            action_text = "replaced" if config.action_type == "replace" else "added"
            
            if config.repo_type == "devops":
                commit_msg = f"Auto-sync: {action_text.capitalize()} configuration for {apps_list} in DevOps repo"
                git_results["devops_repo"] = git_commit_and_push(DEVOPS_REPO_PATH, commit_msg)
            else:
                commit_msg = f"Auto-sync: {action_text.capitalize()} Dockerfile for {apps_list}"
                git_results["application_repo"] = git_commit_and_push(APPLICATION_REPO_PATH, commit_msg)
        
        change_log = ChangeLog(
            repo_type=config.repo_type,
            applications=config.applications,
            action_type=config.action_type,
            files_modified=files_modified,
            status="success" if files_modified and not errors else "partial" if files_modified else "failed",
            details="; ".join(errors) if errors else None
        )
        
        log_dict = change_log.model_dump()
        log_dict['timestamp'] = log_dict['timestamp'].isoformat()
        await db.change_logs.insert_one(log_dict)
        
        response_data = {
            "status": change_log.status,
            "files_modified": files_modified,
            "errors": errors,
            "change_log_id": change_log.id,
            "github_sync": git_results
        }
        
        return response_data
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/change-logs")
async def get_change_logs(limit: int = 50):
    logs = await db.change_logs.find({}, {"_id": 0}).sort("timestamp", -1).to_list(limit)
    
    for log in logs:
        if isinstance(log.get('timestamp'), str):
            log['timestamp'] = datetime.fromisoformat(log['timestamp'])
    
    return logs


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
