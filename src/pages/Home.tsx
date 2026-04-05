import RuleOf3 from '../components/RuleOf3';
import Timer from '../components/Timer';
import EnergyLog from '../components/EnergyLog';
import EmergencyMode from '../components/EmergencyMode';

export default function HomePage() {
  return (
    <div>
      <EnergyLog />
      <RuleOf3 />
      <Timer />
      <EmergencyMode />
    </div>
  );
}
