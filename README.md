# n8n-nodes-whereisanything

An [n8n](https://n8n.io) community node for [Where Is Anything](https://whereisanything.com). Ask where anything is, in plain words, and get data: a place, an address, a trail, a list of shops, a brand in a country.

## Install

In n8n: **Settings > Community nodes > Install**, then enter `n8n-nodes-whereisanything`.

## Use

Add the **Where Is Anything** node and type a question, or map it from an earlier node.

| Question | What comes out |
|---|---|
| `Lac d'Annecy` | One item: name, position, country, OpenStreetMap id |
| `pharmacies in Carouge` | One item per pharmacy. The first 10 are complete, with address, opening hours, phone and website where the map has them. The others hold a position and `position_only: true` |
| `{{ $json.address }}` | The position of each address from the earlier node |

| Field | Meaning |
|---|---|
| Options > Output | One item per place (default), or the whole answer in one item |
| Options > Country | Two-letter code, for names that exist in many countries |
| Options > Include Shapes | Adds the outline or line as GeoJSON |

When nothing fits you get one item with `found: false`. Read `confidence` too: this is an early version and can return a wrong place.

The node can also be used as a tool by the AI Agent node.

## Example workflow

[Build a list of local businesses in Google Sheets](https://github.com/whereisanything/n8n-nodes-whereisanything/blob/main/examples/local-businesses-to-google-sheets.json): write searches such as `dentists in Colmar` and `plumbers in Strasbourg`, get up to 10 complete businesses for each, without repeats, one per row. Download the file, then in n8n choose **Import from File** in the workflow menu.

To find the position of addresses you already have, connect a node that gives one address per item and set **Question** to `{{ $json.address }}`.

## Credentials

None are needed: without a key you have 60 questions per hour and 200 per day per address. On n8n Cloud that address may be shared with others, so a key is better. Create a [free key](https://whereisanything.com/account) (600 per hour, 3000 per day), set **Authentication** to **API Key** and paste it into a new credential.

## Compatibility

Tested with n8n 2.50. The node has no dependencies of its own.

## Good to know

Questions that need the web can take 15 seconds or more. When a limit is reached, the service answers with status 429: turn on **Retry On Fail** in the node's settings, or use a key. Complete lists as a file are sold on [whereisanything.com](https://whereisanything.com). Show the credit "© OpenStreetMap contributors" with the results.

[Guide](https://whereisanything.com/integrations/n8n) · [API reference](https://whereisanything.com/docs) · [Terms](https://whereisanything.com/terms) · MIT licence
