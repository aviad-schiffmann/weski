"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerBClient = void 0;
const hotelAPIClient_1 = require("./hotelAPIClient");
// ─────────────────────────────────────────────────────────────────────────────
class ServerBClient extends hotelAPIClient_1.HotelAPIClient {
    constructor(apiKey) {
        super('https://gya7b1xubh.execute-api.eu-west-2.amazonaws.com/default/HotelsSimulator', apiKey);
    }
    toServerRequest(request) {
        return {
            query: {
                from_date: request.start_date,
                to_date: request.end_date,
                travelers: request.group_size,
                location: request.ski_site,
            }
        };
    }
    fromServerResponse(raw, groupSize) {
        const response = raw;
        // API Gateway may deliver body as a JSON string rather than a parsed object
        const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;
        if (body?.success !== 'true') {
            console.error('[ServerB] API responded with success=false:', body);
            return [];
        }
        console.log(`[ServerB] API responded with ${JSON.stringify(body).slice(0, 200)}`);
        return body?.accommodations?.map((h) => {
            const mainImageEntry = h.HotelDescriptiveContent.Images.find((img) => img.MainImage === 'True');
            return {
                hotel_name: h.HotelName,
                number_of_people: groupSize,
                price: parseFloat(h.PricesInfo.AmountAfterTax),
                rating: parseInt(h.HotelInfo.Rating, 10),
                beds: parseInt(h.HotelInfo.Beds, 10),
                position: {
                    latitude: parseFloat(h.HotelInfo.Position.Latitude),
                    longitude: parseFloat(h.HotelInfo.Position.Longitude),
                    distances: h.HotelInfo.Position.Distances,
                },
                images: h.HotelDescriptiveContent.Images.map((img) => img.URL),
                main_image: mainImageEntry?.URL ?? null,
            };
        });
    }
    async searchHotels(request) {
        const results = [];
        for await (const batch of this.searchHotelsStream(request)) {
            results.push(...batch);
        }
        return results;
    }
    /**
     * Fires one request per group_size (request.group_size … 10) in parallel
     * and yields each batch the moment its request settles, without waiting
     * for the rest.
     *
     * Uses a "race-and-replace" pattern: once a slot wins the race it is
     * swapped for a never-resolving promise so it cannot win again.
     */
    async *searchHotelsStream(request) {
        const groupSizes = Array.from({ length: 10 - request.group_size + 1 }, (_, i) => request.group_size + i);
        console.log('here 1');
        const PARKED = new Promise(() => { });
        const slots = groupSizes.map((size, idx) => {
            const body = this.toServerRequest({ ...request, group_size: size });
            return this.post('', body)
                .then((raw) => ({ results: this.fromServerResponse(raw, size) ?? [], idx }))
                .catch((err) => {
                console.error(`[ServerB] group_size=${size} failed:`, err?.message ?? err);
                return { results: [], idx };
            });
        });
        const racing = [...slots];
        for (let remaining = groupSizes.length; remaining > 0; remaining--) {
            const { results, idx } = await Promise.race(racing);
            racing[idx] = PARKED;
            if (results.length > 0)
                yield results;
        }
    }
}
exports.ServerBClient = ServerBClient;
