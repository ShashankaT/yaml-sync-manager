import { useState, useEffect } from "react";
import axios from "axios";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Settings, CheckCircle2, AlertCircle, Download, Upload, Trash2, Plus, Cog } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DevOpsAutomation = () => {
  const [applications, setApplications] = useState([]);
  const [selectedApps, setSelectedApps] = useState([]);
  const [repoType, setRepoType] = useState("devops");
  const [actionType, setActionType] = useState("replace");
  const [existingText, setExistingText] = useState("");
  const [replacementText, setReplacementText] = useState("");
  const [newLine, setNewLine] = useState("");
  const [filePath, setFilePath] = useState("deployment.yaml");
  const [environment, setEnvironment] = useState("Dev");
  const [region, setRegion] = useState("east1");
  const [changeLogs, setChangeLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("configuration");
  const [showAddAppDialog, setShowAddAppDialog] = useState(false);
  const [newApp, setNewApp] = useState({
    id: "",
    name: "",
    display_name: "",
    description: ""
  });

  useEffect(() => {
    fetchApplications();
    fetchChangeLogs();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await axios.get(`${API}/applications`);
      setApplications(response.data);
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to load applications");
    }
  };

  const fetchChangeLogs = async () => {
    try {
      const response = await axios.get(`${API}/change-logs`);
      setChangeLogs(response.data);
    } catch (error) {
      console.error("Error fetching change logs:", error);
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedApps(applications.map(app => app.id));
    } else {
      setSelectedApps([]);
    }
  };

  const handleAppToggle = (appId) => {
    setSelectedApps(prev => 
      prev.includes(appId) 
        ? prev.filter(id => id !== appId)
        : [...prev, appId]
    );
  };

  const handleApplyConfiguration = async () => {
    if (selectedApps.length === 0) {
      toast.error("Please select at least one application");
      return;
    }

    if (actionType === "replace" && (!existingText || !replacementText)) {
      toast.error("Please provide both existing text and replacement text");
      return;
    }

    if (actionType === "add" && !newLine) {
      toast.error("Please provide the new line to add");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        repo_type: repoType,
        applications: selectedApps,
        action_type: actionType,
        existing_text: existingText || null,
        replacement_text: replacementText || null,
        new_line: newLine || null,
        file_path: filePath,
        environment: environment,
        region: repoType === "devops" ? region : null
      };

      const response = await axios.post(`${API}/configurations/apply`, payload);
      
      if (response.data.status === "success") {
        toast.success(`Successfully updated ${response.data.files_modified.length} file(s)`);
      } else if (response.data.status === "partial") {
        toast.warning(`Partially updated. ${response.data.errors.length} error(s) occurred`);
      } else {
        toast.error("Failed to apply configuration");
      }

      fetchChangeLogs();
      setActiveTab("results");
    } catch (error) {
      console.error("Error applying configuration:", error);
      toast.error("Failed to apply configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSelected = () => {
    setSelectedApps([]);
    toast.success("Selection cleared");
  };

  const handleAddApplication = async () => {
    if (!newApp.id || !newApp.name || !newApp.display_name) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!/^[a-z0-9]+$/.test(newApp.id)) {
      toast.error("Application ID must be lowercase alphanumeric only");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/applications`, newApp);
      
      if (response.data.status === "success") {
        toast.success(response.data.message);
        toast.info(`Created ${response.data.created_files.length} file(s)`);
        setShowAddAppDialog(false);
        setNewApp({ id: "", name: "", display_name: "", description: "" });
        fetchApplications();
      } else {
        toast.warning(response.data.message);
      }
    } catch (error) {
      console.error("Error adding application:", error);
      toast.error(error.response?.data?.detail || "Failed to add application");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container min-h-screen" data-testid="devops-automation-page">
      <div className="max-w-5xl mx-auto p-6 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-md">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">DevOps Automation Tool</h1>
                <p className="text-sm text-slate-500 mt-0.5">Bulk configuration changes across multiple repositories</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Dialog open={showAddAppDialog} onOpenChange={setShowAddAppDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9" data-testid="add-app-btn">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Application
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]" data-testid="add-app-dialog">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Add New Application
                    </DialogTitle>
                    <DialogDescription>
                      Create a new .NET application with automatic directory structure and template files
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="app-id" className="text-sm font-medium">Application ID * <span className="text-xs text-slate-500">(lowercase, no spaces)</span></Label>
                      <Input
                        id="app-id"
                        placeholder="e.g., myapp"
                        value={newApp.id}
                        onChange={(e) => setNewApp({...newApp, id: e.target.value.toLowerCase()})}
                        className="mt-1.5"
                        data-testid="app-id-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="app-name" className="text-sm font-medium">Application Name * <span className="text-xs text-slate-500">(PascalCase)</span></Label>
                      <Input
                        id="app-name"
                        placeholder="e.g., MyApp"
                        value={newApp.name}
                        onChange={(e) => setNewApp({...newApp, name: e.target.value})}
                        className="mt-1.5"
                        data-testid="app-name-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="app-display" className="text-sm font-medium">Display Name *</Label>
                      <Input
                        id="app-display"
                        placeholder="e.g., My Application"
                        value={newApp.display_name}
                        onChange={(e) => setNewApp({...newApp, display_name: e.target.value})}
                        className="mt-1.5"
                        data-testid="app-display-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="app-desc" className="text-sm font-medium">Description</Label>
                      <Textarea
                        id="app-desc"
                        placeholder="Brief description of the application"
                        value={newApp.description}
                        onChange={(e) => setNewApp({...newApp, description: e.target.value})}
                        className="mt-1.5 min-h-[80px]"
                        data-testid="app-desc-input"
                      />
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs text-blue-800">
                      <strong>Auto-generated files:</strong>
                      <ul className="mt-1 space-y-0.5 ml-4 list-disc">
                        <li>/application-repo/{newApp.id || "appid"}/Dockerfile</li>
                        <li>/devops-repo/{newApp.id || "appid"}.devops.east1.yaml</li>
                        <li>/devops-repo/{newApp.id || "appid"}.devops.east2.yaml</li>
                      </ul>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAddAppDialog(false)} data-testid="cancel-add-btn">
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleAddApplication} 
                      disabled={loading || !newApp.id || !newApp.name || !newApp.display_name}
                      className="bg-blue-600 hover:bg-blue-700"
                      data-testid="confirm-add-btn"
                    >
                      {loading ? "Creating..." : "Create Application"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button variant="outline" size="sm" className="h-9" data-testid="download-template-btn">
                <Download className="w-4 h-4 mr-2" />
                Download Template
              </Button>
              <Button size="sm" className="h-9 bg-blue-600 hover:bg-blue-700" data-testid="upload-csv-btn">
                <Upload className="w-4 h-4 mr-2" />
                Upload CSV
              </Button>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <Card className="border-slate-200 shadow-sm">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b border-slate-200 px-6 pt-6">
              <TabsList className="grid w-full max-w-md grid-cols-2 bg-slate-100 p-1 rounded-md h-10" data-testid="main-tabs">
                <TabsTrigger 
                  value="configuration" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 font-medium text-sm"
                  data-testid="configuration-tab"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Configuration
                </TabsTrigger>
                <TabsTrigger 
                  value="results" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 font-medium text-sm"
                  data-testid="results-tab"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Results
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Configuration Tab */}
            <TabsContent value="configuration" className="mt-0">
              <CardContent className="p-6 space-y-6">
                {/* Applications Section */}
                <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        1
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">Applications ({selectedApps.length} of {applications.length} selected)</h3>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 text-red-600 border-red-200 hover:bg-red-50"
                      onClick={handleRemoveSelected}
                      disabled={selectedApps.length === 0}
                      data-testid="remove-selected-btn"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove Selected
                    </Button>
                  </div>

                  {/* Repository Type Selection */}
                  <div className="mb-4">
                    <Label className="text-sm font-medium text-slate-700 mb-2 block">Change in Repository *</Label>
                    <RadioGroup value={repoType} onValueChange={setRepoType} className="flex gap-4" data-testid="repo-type-radio">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="devops" id="devops" data-testid="devops-repo-radio" />
                        <Label htmlFor="devops" className="font-normal cursor-pointer">DevOps Repo</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="application" id="application" data-testid="application-repo-radio" />
                        <Label htmlFor="application" className="font-normal cursor-pointer">Application Repo</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Target File Type */}
                  <div className="mb-4">
                    <Label className="text-sm font-medium text-slate-700 mb-2 block">Target File Type *</Label>
                    <RadioGroup value={repoType === "devops" ? "yaml" : "dockerfile"} className="flex gap-4" data-testid="file-type-radio">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yaml" id="yaml" checked={repoType === "devops"} disabled data-testid="yaml-radio" />
                        <Label htmlFor="yaml" className="font-normal">
                          {repoType === "devops" ? "DevOps YAML Files (Kubernetes, Helm, etc.)" : "Dockerfile"}
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Select All Checkbox */}
                  <div className="flex items-center space-x-2 mb-3 p-2 bg-blue-50 border border-blue-200 rounded" data-testid="select-all-section">
                    <Checkbox 
                      id="select-all" 
                      checked={selectedApps.length === applications.length}
                      onCheckedChange={handleSelectAll}
                      data-testid="select-all-checkbox"
                    />
                    <Label htmlFor="select-all" className="font-medium cursor-pointer text-sm">Select All Applications</Label>
                  </div>

                  {/* Application List */}
                  <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto" data-testid="applications-list">
                    {applications.map((app) => (
                      <div 
                        key={app.id} 
                        className={`flex items-center space-x-2 p-3 border rounded transition-all ${
                          selectedApps.includes(app.id) 
                            ? 'bg-blue-50 border-blue-300' 
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                        data-testid={`app-item-${app.id}`}
                      >
                        <Checkbox 
                          id={app.id} 
                          checked={selectedApps.includes(app.id)}
                          onCheckedChange={() => handleAppToggle(app.id)}
                          data-testid={`app-checkbox-${app.id}`}
                        />
                        <Label htmlFor={app.id} className="font-normal cursor-pointer text-sm flex-1">{app.display_name}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Type */}
                <div>
                  <Label className="text-sm font-medium text-slate-700 mb-2 block">Action Type *</Label>
                  <RadioGroup value={actionType} onValueChange={setActionType} className="flex gap-4" data-testid="action-type-radio">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="replace" id="replace" data-testid="replace-action-radio" />
                      <Label htmlFor="replace" className="font-normal cursor-pointer">Replace Existing Line</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="add" id="add" data-testid="add-action-radio" />
                      <Label htmlFor="add" className="font-normal cursor-pointer">Add New Line</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Replace Action Fields */}
                {actionType === "replace" && (
                  <>
                    <div>
                      <Label htmlFor="existing-text" className="text-sm font-medium text-slate-700 mb-1.5 block">Enter the Existing Text *</Label>
                      <Textarea 
                        id="existing-text"
                        placeholder="Enter the exact text to find in the file&#10;Example: image: myapp:v1.0"
                        value={existingText}
                        onChange={(e) => setExistingText(e.target.value)}
                        className="font-mono text-sm min-h-[100px] border-slate-300 focus:border-blue-600 focus:ring-blue-600"
                        data-testid="existing-text-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="replacement-text" className="text-sm font-medium text-slate-700 mb-1.5 block">Enter the Text to Replace the Existing One *</Label>
                      <Textarea 
                        id="replacement-text"
                        placeholder="Enter the replacement text&#10;Example: image: myapp:v2.0"
                        value={replacementText}
                        onChange={(e) => setReplacementText(e.target.value)}
                        className="font-mono text-sm min-h-[100px] border-slate-300 focus:border-blue-600 focus:ring-blue-600"
                        data-testid="replacement-text-input"
                      />
                    </div>
                  </>
                )}

                {/* Add Action Fields */}
                {actionType === "add" && (
                  <div>
                    <Label htmlFor="new-line" className="text-sm font-medium text-slate-700 mb-1.5 block">Enter the New Line to Add *</Label>
                    <Textarea 
                      id="new-line"
                      placeholder="Enter the new line to add to the file&#10;Example: - name: NEW_CONFIG_VALUE"
                      value={newLine}
                      onChange={(e) => setNewLine(e.target.value)}
                      className="font-mono text-sm min-h-[100px] border-slate-300 focus:border-blue-600 focus:ring-blue-600"
                      data-testid="new-line-input"
                    />
                  </div>
                )}

                {/* File Path and Environment */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="file-path" className="text-sm font-medium text-slate-700 mb-1.5 block">File Name and Path *</Label>
                    <Input 
                      id="file-path"
                      placeholder="deployment.yaml"
                      value={filePath}
                      onChange={(e) => setFilePath(e.target.value)}
                      className="font-mono h-9 text-sm border-slate-300 focus:border-blue-600 focus:ring-blue-600"
                      data-testid="file-path-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="environment" className="text-sm font-medium text-slate-700 mb-1.5 block">Environment *</Label>
                    <Select value={environment} onValueChange={setEnvironment}>
                      <SelectTrigger className="h-9 border-slate-300" data-testid="environment-select">
                        <SelectValue placeholder="Select environment" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Dev">Dev</SelectItem>
                        <SelectItem value="Staging">Staging</SelectItem>
                        <SelectItem value="Prod">Prod</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Region Selection (for DevOps Repo) */}
                {repoType === "devops" && (
                  <div>
                    <Label htmlFor="region" className="text-sm font-medium text-slate-700 mb-1.5 block">Region *</Label>
                    <Select value={region} onValueChange={setRegion}>
                      <SelectTrigger className="h-9 border-slate-300" data-testid="region-select">
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="east1">East 1</SelectItem>
                        <SelectItem value="east2">East 2</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Apply Button */}
                <div className="pt-4 border-t border-slate-200">
                  <Button 
                    onClick={handleApplyConfiguration}
                    disabled={loading || selectedApps.length === 0}
                    className="w-full h-10 bg-blue-600 hover:bg-blue-700 font-medium"
                    data-testid="apply-configuration-btn"
                  >
                    {loading ? "Applying..." : "Apply Configuration"}
                  </Button>
                </div>
              </CardContent>
            </TabsContent>

            {/* Results Tab */}
            <TabsContent value="results" className="mt-0">
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-1">Change History</h3>
                  <p className="text-sm text-slate-500">Recent configuration changes applied to repositories</p>
                </div>

                {changeLogs.length === 0 ? (
                  <div className="text-center py-12 text-slate-400" data-testid="no-results">
                    <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No configuration changes applied yet</p>
                  </div>
                ) : (
                  <div className="space-y-3" data-testid="change-logs-list">
                    {changeLogs.map((log, index) => (
                      <div key={log.id || index} className="border border-slate-200 rounded-md p-4 bg-white" data-testid={`change-log-${index}`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                              log.status === 'success' ? 'bg-emerald-500' :
                              log.status === 'partial' ? 'bg-amber-500' : 'bg-red-500'
                            }`}></div>
                            <span className="text-sm font-medium text-slate-900 capitalize">{log.action_type} Action</span>
                          </div>
                          <span className="text-xs text-slate-500">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 space-y-1">
                          <p><strong>Repository:</strong> {log.repo_type === 'devops' ? 'DevOps Repo' : 'Application Repo'}</p>
                          <p><strong>Applications:</strong> {log.applications.join(', ')}</p>
                          <p><strong>Files Modified:</strong> {log.files_modified.length}</p>
                          {log.details && (
                            <p className="text-red-600"><strong>Errors:</strong> {log.details}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Important Notes */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md" data-testid="important-notes">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-blue-900 mb-2">Important Notes:</h4>
              <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
                <li>All changes will create pull requests for review before merging</li>
                <li>Ensure you have proper access permissions to the repositories</li>
                <li>Backup or tag your repositories before running bulk changes</li>
                <li>Review the dry run results carefully before executing actual changes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevOpsAutomation;
