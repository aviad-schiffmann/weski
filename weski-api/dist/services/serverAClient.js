"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerAClient = void 0;
const hotelAPIClient_1 = require("./hotelAPIClient");
// ─────────────────────────────────────────────────────────────────────────────
class ServerAClient extends hotelAPIClient_1.HotelAPIClient {
    constructor(apiKey) {
        super('https://api.server-a-hotels.com/v1', apiKey);
    }
    toServerRequest(request) {
        return {
            checkIn: request.start_date,
            checkOut: request.end_date,
            guests: request.group_size,
            city: String(request.ski_site),
        };
    }
    fromServerResponse(raw, groupSize) {
        const { available_hotels } = raw;
        return available_hotels.map((h) => ({
            hotel_name: h.name,
            number_of_people: groupSize,
            price: h.totalCost,
        }));
    }
    async searchHotels(request) {
        const body = this.toServerRequest(request);
        const raw = await this.post('/search', body);
        return this.fromServerResponse(raw, request.group_size);
    }
}
exports.ServerAClient = ServerAClient;
