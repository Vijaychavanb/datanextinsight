const request = require('supertest');
const { expect } = require('chai');
require('./mochaSetup');
const app = require('../server');
const Blog = require('../models/Blog');
const sampleData = require('./sampleData');

describe('Blog Views', () => {
    before(() => {
        sinon.stub(Blog, 'getAll').resolves([sampleData.sampleBlog]);
        sinon.stub(Blog, 'getCount').resolves(1);
        sinon.stub(Blog, 'getFeatured').resolves([sampleData.sampleBlog]);
        sinon.stub(Blog, 'getLatest').resolves([sampleData.sampleBlog]);
        sinon.stub(Blog, 'getRelated').resolves([sampleData.sampleBlog]);
        sinon.stub(Blog, 'getBySlug').resolves(sampleData.sampleBlog);
    });

    after(() => {
        sinon.restore();
    });

    it('Blogs page renders blog cards', async () => {
        const res = await request(app).get('/blogs');
        expect(res.statusCode).to.equal(200);
        expect(res.text).to.include('All Blog Posts');
        expect(res.text).to.include('card-item');
    });

    it('Blog single page renders main image', async () => {
        const res = await request(app).get('/blog/sample-blog-for-testing');
        expect(res.statusCode).to.equal(200);
        expect(res.text).to.match(/<picture>|<img[^>]+/);
    });

    it('Home page renders featured/latest blogs', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).to.equal(200);
        expect(res.text).to.match(/Featured Posts|Latest Posts/);
    });
});
