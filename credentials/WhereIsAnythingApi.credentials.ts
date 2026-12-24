import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class WhereIsAnythingApi implements ICredentialType {
	name = 'whereIsAnythingApi';

	displayName = 'Where Is Anything API';

	icon: Icon = {
		light: 'file:../icons/whereisanything.svg',
		dark: 'file:../icons/whereisanything.dark.svg',
	};

	documentationUrl = 'https://whereisanything.com/docs#api-keys';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Free key from whereisanything.com/account',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://whereisanything.com',
			url: '/v1/where',
			qs: { q: 'Paris', geometry: '0' },
		},
	};
}
