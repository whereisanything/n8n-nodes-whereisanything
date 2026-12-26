# n8n-nodes-whereisanything

An [n8n](https://n8n.io) community node for [Where Is Anything](https://whereisanything.com). Ask where anything is, in plain words, and get data: a place, an address, a trail, a list of shops, a brand in a country.

## Install

In n8n: **Settings > Community nodes > Install**, then enter `n8n-nodes-whereisanything`.

## Use

Add the **Where Is Anything** node and type a question, or map it from an earlier node.

| Question | What comes out |
|---|---|
| `Lac d'Annecy` | One item: name, position, country, OpenStreetMap id |
| `pharmacies in Carouge` | One item per pharmacy, with address, opening hours, phone and website where the map has them |
| `{{ $json.address }}` | The position of each address from the earlier node |

| Field | Meaning |
|---|---|
| Options > Output | One item per place (default), or the whole answer in one item |
| Options > Country | Two-letter code, for names that exist in many countries |
| Options > Include Shapes | Adds the outline or line as GeoJSON |

When nothing fits you get one item with `found: false`. Read `confidence` too: this is an early version and can return a wrong place.

The node can also be used as a tool by the AI Agent node.

## Credentials

None are needed: without a key you have 60 questions per hour and 200 per day per address. On n8n Cloud that address may be shared with others, so a key is better. Create a [free key](https://whereisanything.com/account) (600 per hour, 3000 per day), set **Authentication** to **API Key** and paste it into a new credential.

## Good to know

Questions that need the web can take 15 seconds or more. Show the credit "© OpenStreetMap contributors" with the results.

[Guide](https://whereisanything.com/integrations/n8n) · [API reference](https://whereisanything.com/docs) · [Terms](https://whereisanything.com/terms) · MIT licence
