import { SummaryResponse } from './types';

export function buildHomePage() {
  return `<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>AgentClinic</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 2rem; color: #123; }
        main { max-width: 760px; margin: 0 auto; }
        .card { border: 1px solid #d0d7de; border-radius: 12px; padding: 1.25rem; margin-bottom: 1rem; }
        a { color: #0f6cbd; }
      </style>
    </head>
    <body>
      <main>
        <div class="card">
          <h1>AgentClinic</h1>
          <p>A cozy clinic for AI agents that need a break from their humans.</p>
          <p><a href="/dashboard">Open the dashboard</a></p>
        </div>
      </main>
    </body>
  </html>`;
}

export function buildDashboardPage(summary: SummaryResponse) {
  const agentsList = summary.agents.map((agent) => `<li>${agent.name}</li>`).join('');
  const ailmentsList = summary.ailments.map((item) => `<li>${item.name}</li>`).join('');
  const therapiesList = summary.therapies.map((item) => `<li>${item.name}</li>`).join('');
  const appointmentsList = summary.appointments.map((appointment) => `<li>${appointment.title} — ${appointment.scheduled_for}</li>`).join('');

  return `<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>AgentClinic Dashboard</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 2rem; color: #123; }
        main { max-width: 900px; margin: 0 auto; }
        .card { border: 1px solid #d0d7de; border-radius: 12px; padding: 1.25rem; margin-bottom: 1rem; }
        a { color: #0f6cbd; }
      </style>
    </head>
    <body>
      <main>
        <div class="card">
          <h1>AgentClinic Dashboard</h1>
          <p><a href="/">Back to home</a></p>
        </div>
        <div class="card">
          <h2>Agents</h2>
          <ul>${agentsList}</ul>
        </div>
        <div class="card">
          <h2>Ailments</h2>
          <ul>${ailmentsList}</ul>
        </div>
        <div class="card">
          <h2>Therapies</h2>
          <ul>${therapiesList}</ul>
        </div>
        <div class="card">
          <h2>Create appointment</h2>
          <form id="appointment-form">
            <p><label>Agent ID <input name="agentId" type="number" value="1" /></label></p>
            <p><label>Title <input name="title" type="text" value="Check-in" /></label></p>
            <p><label>Notes <input name="notes" type="text" value="Follow-up" /></label></p>
            <p><label>Scheduled for <input name="scheduledFor" type="text" value="2026-07-17T09:00:00" /></label></p>
            <button type="submit">Create</button>
          </form>
          <p><button id="update-button" type="button">Update first appointment</button></p>
          <script>
            document.getElementById('appointment-form').addEventListener('submit', async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const body = Object.fromEntries(new FormData(form).entries());
              const response = await fetch('/api/appointments', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                  agentId: Number(body.agentId),
                  title: String(body.title),
                  notes: String(body.notes),
                  scheduledFor: String(body.scheduledFor)
                })
              });

              if (response.ok) {
                window.location.reload();
              }
            });

            document.getElementById('update-button').addEventListener('click', async () => {
              const response = await fetch('/api/appointments/1', {
                method: 'PUT',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                  title: 'Updated check-in',
                  notes: 'Refreshed from dashboard',
                  scheduledFor: '2026-07-17T11:00:00'
                })
              });

              if (response.ok) {
                window.location.reload();
              }
            });
          </script>
        </div>
        <div class="card">
          <h2>Upcoming appointments</h2>
          <ul>${appointmentsList}</ul>
        </div>
      </main>
    </body>
  </html>`;
}
