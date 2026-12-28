import { render, screen } from '@testing-library/react';
import Greeting from '../components/Gretting';
import { describe, expect, it } from 'vitest';

describe('', () => {
  it('should display the correct greeting', () => {
    render(<Greeting name='john'></Greeting>)
    const heading = screen.getByRole('heading', {
      name: 'Hello, john!'
    })
    expect(heading).toBeInTheDocument();
  })








  it('display name manihs', () => {
    render(<Greeting name='Manish'></Greeting>)
    const heading = screen.getByRole('heading', {
      name: 'Hello, Manish!'
    })
    expect(heading).toBeInTheDocument();
  })
})
