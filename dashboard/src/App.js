import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [metrics, setMetrics] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const fetchData = async () => {
    const m = await axios.get("http://localhost:8080/metrics");
    const a = await axios.get("http://localhost:8080/alerts");
    setMetrics(m.data);
    setAlerts(a.data);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>API Observability Dashboard</h1>

      <h2>Metrics</h2>
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>Endpoint</th>
            <th>Count</th>
            <th>Errors</th>
            <th>Avg Latency</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((m) => (
            <tr key={m._id}>
              <td>{m.endpoint}</td>
              <td>{m.count}</td>
              <td>{m.errors}</td>
              <td>{m.avgLatency.toFixed(4)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Alerts</h2>
      <ul>
        {alerts.map((a) => (
          <li key={a._id}>
            🚨 {a.endpoint} — Count: {a.count}, Errors: {a.errors}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
