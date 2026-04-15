"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HotelAPIClient = void 0;
const baseAPIClient_1 = require("./baseAPIClient");
/**
 * Abstract base for any hotel-search server.
 *
 * Subclasses implement:
 *   - toServerRequest  – map the common request to this server's wire format
 *   - fromServerResponse – map this server's wire response to HotelSearchResult[]
 *   - searchHotels – perform the actual HTTP call
 */
class HotelAPIClient extends baseAPIClient_1.BaseAPIClient {
}
exports.HotelAPIClient = HotelAPIClient;
