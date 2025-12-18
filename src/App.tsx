import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CreateDumpling from "./pages/CreateDumpling";
import DumplingDetails from "./pages/DumplingDetails";
import ReceiveDumpling from "./pages/ReceiveDumpling";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<CreateDumpling />} />
        <Route path="/dumpling/:id" element={<DumplingDetails />} />
        <Route path="/receive" element={<ReceiveDumpling />} />
      </Routes>
    </Router>
  );
}
