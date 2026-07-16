import fastify, { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { getDatabase } from './storage';
import { buildDashboardPage, buildHomePage } from './views';
import { AppointmentInput, AppointmentRecord, SummaryResponse, AgentRecord } from './types';

export async function createApp() {
  const app = fastify();

  await app.register(async function (instance: FastifyInstance) {
    instance.get('/', async (_request: FastifyRequest, reply: FastifyReply) => {
      reply.type('text/html').send(buildHomePage());
    });

    instance.get('/dashboard', async (_request: FastifyRequest, reply: FastifyReply) => {
      const database = await getDatabase();
      const [agents, ailments, therapies, appointments] = await Promise.all([
        database.all<AgentRecord[]>('SELECT id, name FROM agents ORDER BY id'),
        database.all<Array<{ id: number; name: string }>>('SELECT id, name FROM ailments ORDER BY id'),
        database.all<Array<{ id: number; name: string }>>('SELECT id, name FROM therapies ORDER BY id'),
        database.all<AppointmentRecord[]>('SELECT id, agent_id, title, notes, scheduled_for FROM appointments ORDER BY scheduled_for'),
      ]);

      const summary: SummaryResponse = { agents, ailments, therapies, appointments };
      reply.type('text/html').send(buildDashboardPage(summary));
    });

    instance.get('/api/summary', async (_request: FastifyRequest, reply: FastifyReply) => {
      const database = await getDatabase();
      const [agents, ailments, therapies, appointments] = await Promise.all([
        database.all<AgentRecord[]>('SELECT id, name FROM agents ORDER BY id'),
        database.all<Array<{ id: number; name: string }>>('SELECT id, name FROM ailments ORDER BY id'),
        database.all<Array<{ id: number; name: string }>>('SELECT id, name FROM therapies ORDER BY id'),
        database.all<AppointmentRecord[]>('SELECT id, agent_id, title, notes, scheduled_for FROM appointments ORDER BY scheduled_for'),
      ]);

      return { agents, ailments, therapies, appointments };
    });

    instance.post('/api/appointments', async (request: FastifyRequest<{ Body: AppointmentInput }>, reply: FastifyReply) => {
      const { agentId, title, notes, scheduledFor } = request.body;
      const database = await getDatabase();
      const result = await database.run(
        'INSERT INTO appointments (agent_id, title, notes, scheduled_for) VALUES (?, ?, ?, ?)',
        [agentId, title, notes, scheduledFor]
      );

      return reply.code(201).send({ id: result.lastID, agentId, title, notes, scheduledFor });
    });

    instance.put('/api/appointments/:id', async (request: FastifyRequest<{ Params: { id: string }; Body: Omit<AppointmentInput, 'agentId'> }>, reply: FastifyReply) => {
      const { id } = request.params;
      const { title, notes, scheduledFor } = request.body;
      const database = await getDatabase();
      await database.run('UPDATE appointments SET title = ?, notes = ?, scheduled_for = ? WHERE id = ?', [title, notes, scheduledFor, id]);

      return reply.send({ id: Number(id), title, notes, scheduledFor });
    });
  });

  return app;
}

if (require.main === module) {
  createApp().then((app) => {
    app.listen({ port: 3000, host: '0.0.0.0' });
  });
}
