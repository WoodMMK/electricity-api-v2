const request = require('supertest');
const app = require('../index');

describe('Electricity API Endpoints', () => {

    describe('Annual Totals (Usage & Users)', () => {
        // Test Case 1: Total Electricity Usage by Year
        it('SUCCESS: should return a map of total kWh used for all available years', async () => {
            const res = await request(app).get('/api/usage/total-by-year');
            expect(res.statusCode).toBe(200);
            expect(res.body).toMatchObject({
                "2564": 189246962684.69,
                "2565": 196062945539.25003,
                "2566": 202866914583
            });
            expect(typeof res.body["2566"]).toBe('number');
        });

        it('FAILURE: should return 404 when the usage total endpoint is misspelled', async () => {
            const res = await request(app).get('/api/usage/total-by-yr-typo');
            expect(res.statusCode).toBe(404);
        });

        // Test Case 2: Total Electricity Users by Year
        it('SUCCESS: should return a map of total user counts for all available years', async () => {
            const res = await request(app).get('/api/users/total-by-year');
            expect(res.statusCode).toBe(200);
            expect(res.body).toEqual({
                "2564": 25366780,
                "2565": 25849213,
                "2566": 26266339
            });
        });

        it('FAILURE: should return 404 when the users total endpoint is misspelled', async () => {
            const res = await request(app).get('/api/users/total-by-yr-typo');
            expect(res.statusCode).toBe(404);
        });
    });

    describe('Historical Data by Province ', () => {
        // Test Case 3: user history by province  
        it('SUCCESS: should return an array of user count history for a valid province (Krabi)', async () => {
            const res = await request(app).get('/api/users/history/Krabi');
            expect(res.statusCode).toEqual(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body).toHaveLength(3);
            expect(res.body[0]).toMatchObject({
                year: 2566,
                province_name: "Krabi",
                province_code: 81
            });
            expect(res.body[0]).toHaveProperty('residential_count');
        });

        it('EMPTY: should return an empty array when requesting user history for an unknown province', async () => {
            const res = await request(app).get('/api/users/history/Ohio');
            expect(res.statusCode).toBe(200);
            expect(res.body).toEqual([]); 
        });

        // Test Case 4: usage history by province
        it('SUCCESS: should return an array of kWh usage history for a valid province (Sukhothai)', async () => {
            const res = await request(app).get('/api/usage/history/Sukhothai');
            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveLength(3);
            expect(res.body[0]).toMatchObject({
                year: 2566,
                province_name: "Sukhothai",
                province_code: 64
            });
        });

        it('EMPTY: should return an empty array when requesting usage history for an unknown province', async () => {
            const res = await request(app).get('/api/usage/history/Ohio');
            expect(res.statusCode).toBe(200);
            expect(res.body).toEqual([]);
        });
    });

    describe('Specific Record Lookup using Province and Year', () => {
        // Test Case 5: Usage by province and year 
        it('SUCCESS: should return a single usage object for Bangkok in 2566', async () => {
            const res = await request(app).get('/api/usage/Bangkok/2566');
            expect(res.statusCode).toBe(200);
            expect(res.body).toMatchObject({
                year: 2566,
                province_name: "Bangkok",
                province_code: 10,
                residential_kwh: expect.any(Number)
            });
        });

        it('NOT FOUND: should return a "Data not found" message for an invalid province/year usage combo', async () => {
            const res = await request(app).get('/api/usage/Alberta/2567');
            expect(res.statusCode).toBe(200);
            expect(res.body.message).toBe("Data not found");
        });

        // Test Case 6: users by province and year 
        it('SUCCESS: should return a single user count object for Nonthaburi in 2566', async () => {
            const res = await request(app).get('/api/users/Nonthaburi/2566');
            expect(res.statusCode).toBe(200);
            expect(res.body).toMatchObject({
                year: 2566,
                province_name: "Nonthaburi",
                province_code: 12,
                residential_count: expect.any(Number)
            });
        });

        it('NOT FOUND: should return a "Data not found" message for an invalid province/year users combo', async () => {
            const res = await request(app).get('/api/users/Alberta/2567');
            expect(res.statusCode).toBe(200);
            expect(res.body.message).toBe("Data not found");
        });
    });
});