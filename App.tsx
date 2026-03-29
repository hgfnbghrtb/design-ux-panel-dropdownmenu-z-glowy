import DesignSystem from './components/DesignSystem';
import Header from './components/Header';

export default function App() {
  return (
    <>
      <Header />
      <div className="pt-[60px]">
        <DesignSystem />
      </div>
    </>
  );
}
