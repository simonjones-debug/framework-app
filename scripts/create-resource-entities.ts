import contentfulManagement from 'contentful-management';
import * as dotenv from 'dotenv';

dotenv.config();

const accessToken = process.env.CONTENTFUL_ACCESS_TOKEN!;
const orgId = process.env.CONTENTFUL_ORG_ID!;
const appDefId = process.env.CONTENTFUL_APP_DEF_ID!;

async function main() {
  const client = contentfulManagement.createClient({ accessToken });
  const org = await client.getOrganization(orgId);
  const appDef = await org.getAppDefinition(appDefId);

  // 1. Create/update Resource Provider
  const resourceProvider = await appDef.upsertResourceProvider({
    sys: { id: 'default' },
    type: 'function',
    function: {
      sys: {
        type: 'Link',
        linkType: 'Function',
        id: 'externalReferences', // must match function id in manifest
      },
    },
  });

  console.log('✓ Resource Provider created');

  // 2. Create Resource Type
  const resourceType = await resourceProvider.upsertResourceType('default:Item', {
    name: 'Item',
    defaultFieldMapping: {
      title: 'title',
      subtitle: 'subtitle',
    },
  });

  console.log('✓ Resource Type created:', resourceType.sys.id);
  console.log('\nResource type ID for reference fields:', `${appDefId}:Item`);
}

main().catch(console.error);
