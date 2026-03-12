import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DevOpsAutomation from "@/pages/DevOpsAutomation";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DevOpsAutomation />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
