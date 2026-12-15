
import Sidebar from "./components/Sidebar";
import Home from "./pages/Dashboard/Home";
import "./styles/Home.css";

function App() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Home />
      </main>
    </div>
  );
}

export default App;
