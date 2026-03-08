const { expect } = require('chai');
require('./mochaSetup');
const Blog = require('../models/Blog');
const db = require('../config/database');
const sampleData = require('./sampleData');

describe('Blog Model', () => {
    it('getAll returns array of blogs', async () => {
        const blogs = await Blog.getAll(1, 2);
        expect(Array.isArray(blogs)).to.equal(true);
        expect(blogs.length).to.be.at.most(2);
    });

    it('getBySlug returns correct blog or null', async () => {
        const slug = 'sample-blog-for-testing';
        const blog = await Blog.getBySlug(slug);
        expect(blog === null || typeof blog === 'object').to.equal(true);
        if (blog) {
            expect(blog.slug).to.equal(slug);
        }
    });

    it('getFeatured returns featured blogs', async () => {
        const featured = await Blog.getFeatured(2);
        expect(Array.isArray(featured)).to.equal(true);
    });

    it('getLatest returns latest blogs', async () => {
        const latest = await Blog.getLatest(2);
        expect(Array.isArray(latest)).to.equal(true);
    });

    it('getRelated returns related blogs', async () => {
        const related = await Blog.getRelated(1, 13, 2);
        expect(Array.isArray(related)).to.equal(true);
    });

    it('search returns blogs matching term', async () => {
        const results = await Blog.search('AI', null, 2);
        expect(Array.isArray(results)).to.equal(true);
    });

    it('incrementViews and getViews work', async () => {
        const blogId = 13;
        await Blog.incrementViews(blogId, '127.0.0.1');
        const views = await Blog.getViews(blogId);
        expect(typeof views).to.equal('number');
    });

    it('getCount returns 0 by default', async () => {
        const count = await Blog.getCount();
        expect(typeof count).to.equal('number');
        expect(count).to.equal(0);
    });

    it('getBySlug parses JSON image field when present', async () => {
        const imageJson = JSON.stringify({ thumb: 't', medium: 'm', large: 'l' });
        const fakeRow = Object.assign({}, sampleData.sampleBlog, { image: imageJson });
        const stub = sinon.stub(db, 'query').resolves([[fakeRow]]);
        const blog = await Blog.getBySlug('sample-blog-for-testing');
        expect(blog).to.be.an('object');
        expect(blog.image).to.be.an('object');
        expect(blog.image.medium).to.equal('m');
        stub.restore();
    });

    it('syncViewsToDB runs without error and returns 0 when no keys', async () => {
        const synced = await Blog.syncViewsToDB();
        expect(typeof synced).to.equal('number');
        expect(synced).to.equal(0);
    });
});
