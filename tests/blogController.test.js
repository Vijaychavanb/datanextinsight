const request = require('supertest');
const { expect } = require('chai');
require('./mochaSetup');
const app = require('../server');
const Blog = require('../models/Blog');
const sampleData = require('./sampleData');

describe('Blog Controller', () => {
    before(() => {
        sinon.stub(Blog, 'getAll').resolves([ JSON.parse(sampleData.sampleBlog.image) ? Object.assign({}, sampleData.sampleBlog, { image: sampleData.sampleBlog.image }) : sampleData.sampleBlog ]);
        sinon.stub(Blog, 'getCount').resolves(1);
        sinon.stub(Blog, 'getFeatured').resolves([sampleData.sampleBlog]);
        sinon.stub(Blog, 'getLatest').resolves([sampleData.sampleBlog]);
        sinon.stub(Blog, 'getBySlug').resolves(sampleData.sampleBlog);
        sinon.stub(Blog, 'getRelated').resolves([sampleData.sampleBlog]);
    });

    after(() => {
        sinon.restore();
    });

    it('GET /blogs returns 200', async () => {
        const res = await request(app).get('/blogs');
        expect(res.statusCode).to.equal(200);
        expect(res.text).to.include('All Blog Posts');
    });

    it('GET /blog/:slug returns 200 or 404', async () => {
        const res = await request(app).get('/blog/sample-blog-for-testing');
        expect([200, 404]).to.include(res.statusCode);
    });

    it('GET / returns 200', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).to.equal(200);
    });

    it('GET /search returns 200', async () => {
        const res = await request(app).get('/search?q=AI');
        expect(res.statusCode).to.equal(200);
    });
});
