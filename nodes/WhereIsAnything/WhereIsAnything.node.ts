import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes } from 'n8n-workflow';

export class WhereIsAnything implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Where Is Anything',
		name: 'whereIsAnything',
		icon: {
			light: 'file:../../icons/whereisanything.svg',
			dark: 'file:../../icons/whereisanything.dark.svg',
		},
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["question"]}}',
		description: 'Find a place, an address, a trail or a list of places from plain words',
		defaults: { name: 'Where Is Anything' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'whereIsAnythingApi',
				required: true,
				displayOptions: { show: { authentication: ['apiKey'] } },
			},
		],
		properties: [
			{
				displayName: 'Authentication',
				name: 'authentication',
				type: 'options',
				options: [
					{ name: 'None', value: 'none', description: '60 questions per hour, 200 per day' },
					{ name: 'API Key', value: 'apiKey', description: '600 questions per hour, 3000 per day' },
				],
				default: 'none',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Find',
						value: 'find',
						action: 'Find where something is',
						description: 'Find a place, an address, a trail or a list of places',
					},
				],
				default: 'find',
			},
			{
				displayName: 'Question',
				name: 'question',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'e.g. pharmacies in Carouge',
				description: 'What to find, in plain words, up to 300 characters',
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				options: [
					{
						displayName: 'Country',
						name: 'country',
						type: 'string',
						default: '',
						placeholder: 'e.g. fr',
						description: 'Two-letter code of the country you mean, for names that exist in many',
					},
					{
						displayName: 'Include Shapes',
						name: 'geometry',
						type: 'boolean',
						default: false,
						description: 'Whether to add the outline or line of each place as GeoJSON',
					},
					{
						displayName: 'Output',
						name: 'output',
						type: 'options',
						options: [
							{ name: 'One Item per Place', value: 'places' },
							{ name: 'Whole Answer', value: 'answer' },
						],
						default: 'places',
						description:
							'In a list the first 10 places are complete, the others hold only a position. When nothing fits, you get one item with found set to false.',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const out: INodeExecutionData[] = [];

		for (let i = 0; i < this.getInputData().length; i++) {
			try {
				const options = this.getNodeParameter('options', i) as {
					country?: string;
					geometry?: boolean;
					output?: 'places' | 'answer';
				};
				const qs: IDataObject = { q: this.getNodeParameter('question', i) as string };
				if (options.country) qs.country = options.country;
				if (!options.geometry) qs.geometry = '0';
				const request: IHttpRequestOptions = {
					url: 'https://whereisanything.com/v1/where',
					qs,
					headers: { 'User-Agent': 'n8n-nodes-whereisanything' },
					json: true,
					timeout: 60000,
				};

				const answer: IDataObject =
					this.getNodeParameter('authentication', i) === 'apiKey'
						? await this.helpers.httpRequestWithAuthentication.call(
								this,
								'whereIsAnythingApi',
								request,
							)
						: await this.helpers.httpRequest(request);

				if (options.output === 'answer' || !answer.found) {
					out.push({ json: answer, pairedItem: i });
					continue;
				}
				const { query, found, confidence, attribution } = answer;
				for (const place of answer.results as IDataObject[]) {
					out.push({ json: { query, found, confidence, ...place, attribution }, pairedItem: i });
				}
			} catch (error) {
				if (!this.continueOnFail()) {
					throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
				}
				out.push({ json: { error: (error as Error).message }, pairedItem: i });
			}
		}

		return [out];
	}
}
