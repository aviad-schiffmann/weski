"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const services_1 = require("./services");
const app = (0, express_1.default)();
const port = process.env.PORT || 3000;
app.use((0, cors_1.default)());
app.use((_, res, next) => { res.setHeader("X-Weski-Server", "true"); next(); });
app.use(express_1.default.json());
const serverBClient = new services_1.ServerBClient(process.env.SERVER_B_API_KEY);
// One client per upstream server (API keys from env)
const hotelClients = [
    new services_1.ServerAClient(process.env.SERVER_A_API_KEY),
    serverBClient,
];
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Weski API!' });
});
/**
 * POST /hotels/search
 * Body: { start_date, end_date, group_size, ski_site }
 * Returns: aggregated list of hotels from all upstream servers,
 *          each with { hotel_name, number_of_people, price }
 */
app.post('/hotels/search', async (req, res) => {
    const { start_date, end_date, group_size, ski_site } = req.body;
    if (!start_date || !end_date || !group_size || ski_site == null) {
        return res.status(400).json({
            error: 'start_date, end_date, group_size and ski_site are required',
        });
    }
    const searchRequest = {
        start_date,
        end_date,
        group_size: Number(group_size),
        ski_site: Number(ski_site),
    };
    // Fan out to all hotel servers in parallel; collect successes
    const results = await Promise.allSettled(hotelClients.map((client) => client.searchHotels(searchRequest)));
    const hotels = results.flatMap((result) => result.status === 'fulfilled' ? result.value : []);
    res.json({ hotels });
});
/**
 * POST /hotels/search/stream
 * Body: { query: { ski_site, from_date, to_date, group_size } }
 *
 * SSE endpoint for Server B: fires one request per group_size
 * (group_size ... 10) and pushes each batch to the client as soon as
 * that request settles, without waiting for the others.
 *
 * Each SSE event carries a JSON array of ServerBHotelResult.
 * A final "done" event signals the end of the stream.
 */
app.post('/hotels/search/stream', async (req, res) => {
    const { query } = req.body;
    const { ski_site, from_date, to_date, group_size } = query ?? {};
    console.log('[Stream Search] Received request:', { ski_site, from_date, to_date, group_size });
    if (!from_date || !to_date || !group_size || ski_site == null) {
        return res.status(400).json({
            error: 'query.ski_site, query.from_date, query.to_date and query.group_size are required',
        });
    }
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const searchRequest = {
        start_date: from_date,
        end_date: to_date,
        group_size: Number(group_size),
        ski_site: Number(ski_site),
    };
    for await (const batch of serverBClient.searchHotelsStream(searchRequest)) {
        res.write(`data: ${JSON.stringify(batch)}\n\n`);
    }
    res.write('event: done\ndata: null\n\n');
    res.end();
});
// SSE demo endpoint
app.get('/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.write('data: Connected to SSE\n\n');
    let count = 0;
    const interval = setInterval(() => {
        count++;
        res.write(`data: Event ${count}: ${new Date().toISOString()}\n\n`);
        if (count >= 10) {
            res.write('data: Stream ended\n\n');
            res.end();
            clearInterval(interval);
        }
    }, 2000);
    req.on('close', () => {
        clearInterval(interval);
        res.end();
    });
});
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
