// Mock data - replace with your external API
const MOCK_ITEMS = [
  { id: 'item-1', name: 'First Item', description: 'Description one' },
  { id: 'item-2', name: 'Second Item', description: 'Description two' },
  { id: 'item-3', name: 'Third Item', description: 'Description three' },
];

// Search: user typing in the reference picker
const searchHandler = (event: any) => {
  const query = event.query.toLowerCase();

  const items = MOCK_ITEMS
    .filter((item) => item.name.toLowerCase().includes(query))
    .map((item) => ({
      urn: item.id,
      title: item.name,
      subtitle: item.description,
    }));

  return { items, pages: {} };
};

// Lookup: fetch saved references by URN
const lookupHandler = (event: any) => {
  const urns = event.lookupBy?.urns || [];

  const items = urns
    .map((urn: string) => MOCK_ITEMS.find((item) => item.id === urn))
    .filter(Boolean)
    .map((item: any) => ({
      urn: item.id,
      title: item.name,
      subtitle: item.description,
    }));

  return { items, pages: {} };
};

const resourceTypeMappingHandler = (event: any) => {
  return {
    resourceTypes: [
      {
        resourceTypeId: 'default:Item', // the ID of the resourceType create in the CMA to define the external resource.
        graphQLOutputType: 'Item', // the GraphQL type name - output data syntax
        graphQLQueryField: 'item', // the query field name - input query syntax
        graphQLQueryArguments: { //
          id: '/urn', // maps URN to the "id" argument
        },
      },
    ],
  };
};

// GraphQL query handler - resolves actual queries
const graphqlQueryHandler = (event: any) => {
  const { query, variables } = event;
  
  // Contentful sends the query and variables
  // You execute against your data and return the result
  
  // For introspection queries (schema discovery)
  if (query.includes('__schema') || query.includes('__type')) {
    return {
      data: {
        __schema: {
          types: [
            {
              name: 'Item',
              fields: [
                { name: 'id', type: { name: 'String' } },
                { name: 'name', type: { name: 'String' } },
                { name: 'description', type: { name: 'String' } },
              ],
            },
          ],
        },
      },
    };
  }
  
  // For actual item queries: item(id: "item-1")
  // Extract the id from variables or parse from query
  const id = variables?.id;
  
  if (id) {
    const item = MOCK_ITEMS.find((i) => i.id === id);
    if (item) {
      return {
        data: {
          item: {
            id: item.id,
            name: item.name,
            description: item.description,
          },
        },
      };
    }
  }
  
  return { data: { item: null } };
};

// Main handler - routes to sub-handlers
export const handler = async (event: any) => {
  console.log('Event type:', event.type);

  switch (event.type) {
    case 'resources.search':
      return searchHandler(event);
    case 'resources.lookup':
      return lookupHandler(event);
    case 'graphql.resourcetype.mapping':
      return resourceTypeMappingHandler(event);
    case 'graphql.query':
      return graphqlQueryHandler(event);
    default:
      throw new Error(`Unknown event type: ${event.type}`);
  }
};
