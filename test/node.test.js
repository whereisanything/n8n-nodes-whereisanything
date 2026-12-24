const test = require('node:test');
const assert = require('node:assert/strict');
const { WhereIsAnything } = require('../dist/nodes/WhereIsAnything/WhereIsAnything.node.js');

const run = (parameters, answer, carryOn = false) => {
	const calls = [];
	const reply = async (request) => {
		calls.push(request);
		if (answer instanceof Error) throw answer;
		return answer;
	};
	const context = {
		getInputData: () => [{ json: {} }],
		getNodeParameter: (name) =>
			({ question: 'q', authentication: 'none', options: {}, ...parameters })[name],
		getNode: () => ({ name: 'n', type: 't', typeVersion: 1, position: [0, 0], parameters: {} }),
		continueOnFail: () => carryOn,
		helpers: {
			httpRequest: reply,
			httpRequestWithAuthentication: (name, request) => {
				calls.push(name);
				return reply(request);
			},
		},
	};
	return new WhereIsAnything().execute.call(context).then(([items]) => ({ items, calls }));
};
const two = {
	query: 'q',
	found: true,
	confidence: 'high',
	attribution: '©',
	results: [{ name: 'a' }, { name: 'b' }],
};

test('one item per place, without shapes and without a key by default', async () => {
	const { items, calls } = await run({}, two);
	assert.deepEqual(
		items.map((i) => [i.json.name, i.json.confidence, i.pairedItem]),
		[
			['a', 'high', 0],
			['b', 'high', 0],
		],
	);
	assert.deepEqual(calls[0].qs, { q: 'q', geometry: '0' });
});
test('whole answer, with key, country and shapes', async () => {
	const { items, calls } = await run(
		{ authentication: 'apiKey', options: { output: 'answer', country: 'fr', geometry: true } },
		two,
	);
	assert.deepEqual(items[0].json, two);
	assert.equal(calls[0], 'whereIsAnythingApi');
	assert.deepEqual(calls[1].qs, { q: 'q', country: 'fr' });
});
test('not found is one item, not an empty output', async () => {
	const { items } = await run({}, { found: false, results: [] });
	assert.equal(items.length, 1);
	assert.equal(items[0].json.found, false);
});
test('a failure stops the workflow, unless it is set to continue', async () => {
	await assert.rejects(run({}, new Error('limit')));
	assert.equal((await run({}, new Error('limit'), true)).items[0].json.error, 'limit');
});
