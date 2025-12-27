const { expect } = require('chai');
let sample = require('../config/constants').sampleBlogsIT;
const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

const BASE_URL = process.env.BASE_URL
const CREATE_ENDPOINT = process.env.INTEGRATION_CREATE_ENDPOINT || '/createBlog';
const DELETE_ENDPOINT_TEMPLATE = process.env.INTEGRATION_DELETE_ENDPOINT || '/deleteBlog/{id}';
const AUTH_HEADER_VALUE = process.env.INTEGRATION_AUTH_TOKEN || process.env.INTEGRATION_API_KEY || '';
sample.image = process.env.INTEGRATION_IMAGE_BASE64 || '';

function buildHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    headers.authorization = `Bearer ${AUTH_HEADER_VALUE}`;
    return headers;
}

async function tryCreate() {
    const url = (CREATE_ENDPOINT.startsWith('http') ? CREATE_ENDPOINT : (BASE_URL + CREATE_ENDPOINT));
    console.log(`Creating test blog via ${url}`);
    try {
        const res = await axios.post(url, sample, { headers: buildHeaders(), timeout: 10000 });
        return res;
    } catch (err) {
        throw err;
    }
}

async function tryDelete(id) {
    const template = DELETE_ENDPOINT_TEMPLATE;
    const path = template.replace('{id}', id);
    const url = (path.startsWith('http') ? path : (BASE_URL + path));
    console.log(`Deleting test blog via ${url}`);
    try {
        const res = await axios.delete(url, { headers: buildHeaders(), timeout: 10000 });
        return res;
    } catch (err) {
        throw err;
    }
}

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

describe('Integration Tests - Blogs (create, update, toggle, delete)', function () {
    this.timeout(30000);
    let created = null;

    it('creates a new blog via API', async function () {
        await delay(2000);
        let res;
        try {
            res = await tryCreate();
        } catch (err) {
            const msg = err.response ? `${err.response.status} ${err.response.statusText} - ${JSON.stringify(err.response.data)}` : err.message;
            throw new Error(`Create request failed: ${msg}`);
        }
        expect(res).to.exist;
        expect([200, 201]).to.include(res.status);
        const body = res.data;
        expect(body).to.be.an('object');
        expect(body.success).to.equal(true);
        expect(body.data).to.be.an('object');
        expect(body.data.Status).to.equal('Success');
        expect(body.data.actingMessage).to.equal('Blog created successfully.');
        expect(body.data.data).to.be.an('object');
        expect(body.data.data.id).to.be.a('number');
        expect(body.message).to.equal('Blog created successfully.');
        const id = body.data.data.id || body.data?.id || (body.blog && body.blog.id);
        expect(id).to.exist;
        created = { id, slug: sample.slug };
    });

    it('blog page returns 200 and contains the created blog', async function () {
        await delay(2000);
        if (!created) this.skip();
        const listUrl = `${BASE_URL}/getBlogById/${created.id}`;
        console.log(`Checking blog list via ${listUrl}`);
        const res = await axios.get(listUrl, {
            headers: buildHeaders(),
            timeout: 10000
        });

        const body = res.data;
        expect(res.status).to.equal(200);
        expect(body).to.be.an('object');
        expect(body.success).to.equal(true);
        expect(body.message).to.equal('Blog retrieved successfully.');
        expect(body.data).to.be.an('object');
        expect(body.data.Status).to.equal('Success');
        const blog = body.data.data;
        expect(blog).to.be.an('object');
        expect(blog.title).to.equal(sample.title);
        expect(blog.slug).to.equal(sample.slug);
        expect(blog.description).to.equal(sample.description);
        expect(blog.meta_description).to.equal(sample.meta_description);
        expect(blog.meta_keywords).to.equal(sample.meta_keywords);
        expect(blog.website).to.equal(sample.website);
        expect(blog.categoryId).to.equal(sample.categoryId);
        expect(blog.featured).to.equal(sample.featured);
        expect(blog.isActive).to.equal(sample.isActive);
        expect(blog.published_at).to.equal(sample.published_at);
        expect(blog.image).to.be.a('string');
        expect(blog.image).to.include('/images/blogs/');
        expect(blog.id).to.equal(created.id);
        expect(blog.createdAt).to.exist;
        expect(blog.updatedAt).to.exist;
    });

    it('edit created blog', async function () {
        await delay(2000);
        if (!created) this.skip();

        const editUrl = `${BASE_URL}/updateBlog/${created.id}`;
        console.log(`Editing test blog via ${editUrl}`);
        sample.title = sample.title + ' - Updated'
        sample.meta_description = 'Updated ' + sample.meta_description

        try {
            res = await axios.put(editUrl, sample, { headers: buildHeaders(), timeout: 10000 });
        } catch (err) {
            const msg = err.response ? `${err.response.status} ${err.response.statusText} - ${JSON.stringify(err.response.data)}` : err.message;
            throw new Error(`Edit request failed: ${msg}`);
        }
        expect(res).to.exist;
        expect([200, 201]).to.include(res.status);
        const body = res.data;
        expect(body).to.be.an('object');
        expect(body.success).to.equal(true);
        expect(body.data.data.id).to.equal(created.id.toString());
        expect(body.data).to.be.an('object');
        expect(body.data.Status).to.equal('Success');
        expect(body.data.actingMessage).to.equal('Blog updated successfully.');
        expect(body.message).to.equal('Blog updated successfully.');
    });

    it('toggles active status of created blog', async function () {
        await delay(2000);
        if (!created) this.skip();
        const toggleUrl = `${BASE_URL}/toggleBlogStatus/${created.id}`;
        console.log(`Toggling active status of test blog via ${toggleUrl}`);
        let res;
        try {
            res = await axios.patch(toggleUrl, { isActive: false }, { headers: buildHeaders(), timeout: 10000 });
        } catch (err) {
            const msg = err.response ? `${err.response.status} ${err.response.statusText} - ${JSON.stringify(err.response.data)}` : err.message;
            throw new Error(`Toggle request failed: ${msg}`);
        }
        expect(res).to.exist;
        expect([200, 201]).to.include(res.status);
        const body = res.data;
        expect(body).to.be.an('object');
        expect(body.success).to.equal(true);
        expect(body.data).to.be.an('object');
        expect(body.data.Status).to.equal('Success');
        expect(body.data.actingMessage).to.match(/Blog status updated successfully./);
        expect(body.message).to.match(/Blog status updated successfully./);
        const getUrl = `${BASE_URL}/getBlogById/${created.id}`;
        const blogRes = await axios.get(getUrl, {
            headers: buildHeaders(),
            timeout: 10000
        });

        const blogResBody = blogRes.data;
        expect(blogRes.status).to.equal(200);
        expect(blogResBody).to.be.an('object');
        expect(blogResBody.data.data.isActive).to.equal(0);
    });

    it('deletes the test blog via API', async function () {
        await delay(2000);
        if (!created || !created.id) this.skip();
        try {
            const deleteRes = await tryDelete(created.id);
            expect([200, 204]).to.include(deleteRes.status);
        } catch (err) {
            const msg = err.response ? `${err.response.status} ${err.response.statusText}` : err.message;
            throw new Error(`Delete request failed: ${msg}`);
        }
        try {
            const getUrl = `${BASE_URL}/getBlogById/${created.id}`;
            console.log(`Checking blog list via ${getUrl}`);

            const blogRes = await axios.get(getUrl, {
                headers: buildHeaders(),
                timeout: 10000
            });
            expect(blogRes).to.exist;
            expect(blogRes.status).to.equal(200);
            expect(blogRes.data.data.message).to.match(/Sorry! No Record Found/);
        } catch (err) {
            if (err.response) {
                expect(err.response.status).to.be.oneOf([404, 410, 500]);
            }
        }
    });
});
