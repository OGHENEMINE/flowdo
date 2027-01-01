import { mount } from 'cypress/react';

// Replace with your actual component import
function ExampleComponent() {
  return <h1>Hello World</h1>;
}

describe('ExampleComponent', () => {
  it('renders correctly', () => {
    mount(<ExampleComponent />);
    cy.get('h1').should('contain', 'Hello World');
  });
});
