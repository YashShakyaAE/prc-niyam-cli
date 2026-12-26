const request = require("supertest");
const app = require("./app").default;

describe("API Endpoints", () => {
  it("should return 200 status", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
  });
