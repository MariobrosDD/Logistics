import axios from 'axios';

describe('GET /api/health', () => {
  it('responde ok', async () => {
    const res = await axios.get(`/api/health`);

    expect(res.status).toBe(200);
    expect(res.data).toEqual({ status: 'ok' });
  });
});
