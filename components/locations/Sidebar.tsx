import React, { useState, useEffect } from 'react';
import { Button, Paragraph, Stack, TextInput, Card, SectionHeading } from '@contentful/f36-components';
import { SidebarAppSDK } from '@contentful/app-sdk';
import { useSDK } from '@contentful/react-apps-toolkit';

const ACTION_ID = '1Pxvb1q9Jme3kLg928b0Zj'; // Replace with your action ID from Contentful

type ExternalItem = { id: string; name: string; description: string };

const FIELD_ID = 'customExternalReference'; // Your JSON field ID

const Sidebar = () => {
  const sdk = useSDK<SidebarAppSDK>();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  // CER state
  const [cerQuery, setCerQuery] = useState('');
  const [cerResults, setCerResults] = useState<ExternalItem[]>([]);
  const [cerSelected, setCerSelected] = useState<ExternalItem[]>([]);

  // Load existing field value on mount
  useEffect(() => {
    const existing = sdk.entry.fields[FIELD_ID]?.getValue();
    // Ensure it's an array
    setCerSelected(Array.isArray(existing) ? existing : []);
  }, [sdk]);

  // Search external API
  const cerSearch = async () => {
    const res = await fetch(`/api/external-items?q=${cerQuery}`);
    const data = await res.json();
    setCerResults(data.items);
  };

  // Add item
  const cerAddItem = (item: ExternalItem) => {
    if (cerSelected.find((s) => s.id === item.id)) return;
    const newValue = [...cerSelected, item];
    setCerSelected(newValue);
    sdk.entry.fields[FIELD_ID]?.setValue(newValue);
    setCerResults([]);
  };

  // Remove item
  const cerRemoveItem = (id: string) => {
    const newValue = cerSelected.filter((item) => item.id !== id);
    setCerSelected(newValue);
    sdk.entry.fields[FIELD_ID].setValue(newValue);
  };

  const callAction = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await sdk.cma.appActionCall.createWithResponse(
        {
          appDefinitionId: sdk.ids.app!,
          appActionId: ACTION_ID,
          environmentId: sdk.ids.environment,
          spaceId: sdk.ids.space,
        },
        {
          parameters: {
            userInput: inputValue,
          },
        }
      );

      const body = JSON.parse(response.response.body);
      setResult(body.message);

      // Update the title field with the returned value
      if (body.newTitle) {
        sdk.entry.fields.title.setValue(body.newTitle);
      }
    } catch (err) {
      setResult(`Error: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack flexDirection="column" spacing="spacingL">
      {/* Existing Action UI */}
      <Stack flexDirection="column" spacing="spacingM">
        <SectionHeading>App Action</SectionHeading>
        <TextInput
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="New title..."
        />
        <Button onClick={callAction} isLoading={loading}>
          Update Title
        </Button>
        {result && <Paragraph>{result}</Paragraph>}
      </Stack>

      {/* CER UI */}
      <Stack flexDirection="column" spacing="spacingM">
        <SectionHeading>External References</SectionHeading>
        <Stack flexDirection="row" spacing="spacingS">
          <TextInput
            value={cerQuery}
            onChange={(e) => setCerQuery(e.target.value)}
            placeholder="Search items..."
          />
          <Button onClick={cerSearch}>Search</Button>
        </Stack>

        {/* Search Results */}
        {cerResults.length > 0 && (
          <Stack flexDirection="column" spacing="spacingXs">
            <Paragraph>Results:</Paragraph>
            {cerResults.map((item) => (
              <Card key={item.id} onClick={() => cerAddItem(item)} style={{ cursor: 'pointer' }}>
                <strong>{item.name}</strong> — {item.description}
              </Card>
            ))}
          </Stack>
        )}

        {/* Selected Items */}
        {cerSelected.length > 0 && (
          <Stack flexDirection="column" spacing="spacingXs">
            <Paragraph>Selected ({cerSelected.length}):</Paragraph>
            {cerSelected.map((item) => (
              <Card key={item.id}>
                <Stack flexDirection="row" justifyContent="space-between" alignItems="center">
                  <span>{item.name}</span>
                  <Button size="small" variant="negative" onClick={() => cerRemoveItem(item.id)}>
                    ✕
                  </Button>
                </Stack>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>
    </Stack>
  );
};

export default Sidebar;
