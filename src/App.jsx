import Navbar from './components/Layout/Navbar';
import MainLayout from './components/Layout/MainLayout';
import DiceTray from './components/DiceTray/DiceTray';
import { DiceProvider } from './context/DiceContext.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function App() {
  return (
    <DiceProvider>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />
        <MainLayout />
        <DiceTray />
      </div>
    </DiceProvider>
  );
}