import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Creators.app Human UI & Security Flow Tests', () => {
  it('renders Landing Page (Page 1) and opens Auth Modal on Sign In', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/Lo-Fi Dummy Headline Goes Here/i)).toBeInTheDocument();
    expect(screen.getByText(/IMAGE PLACEHOLDER/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText('Welcome to Creators.app')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue with Email' })).toBeDisabled();
  });

  it('validates invalid email (Page 27), handles wrong password + brute-force lockout + forgot password (Pages 14-15, 24), and logs in', async () => {
    const user = userEvent.setup();
    render(<App initialAuthStep="entry" />);

    const emailInput = screen.getByLabelText('Email');
    await user.type(emailInput, 'aanya.kapoor');
    await user.click(screen.getByRole('button', { name: 'Continue with Email' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid email address.');

    await user.clear(emailInput);
    await user.type(emailInput, 'aanya@example.com');
    await user.click(screen.getByRole('button', { name: 'Continue with Email' }));

    expect(screen.getByText('Enter your password')).toBeInTheDocument();

    // Incorrect password attempt
    const pwInput = screen.getByLabelText('Password');
    await user.type(pwInput, 'WrongPass1!');
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Incorrect password. Try again or reset it.'
    );

    // Forgot password flow (Pages 15 -> 14)
    await user.click(screen.getByRole('button', { name: 'Forgot password?' }));
    expect(screen.getByText('Reset your password')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));
    expect(screen.getByText('Check your inbox')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back to Log In' }));

    // Brute-force lockout after 5 total failures
    for (let i = 0; i < 4; i++) {
      await user.clear(screen.getByLabelText('Password'));
      await user.type(screen.getByLabelText('Password'), `Wrong${i}!`);
      await user.click(screen.getByRole('button', { name: 'Log In' }));
    }
    expect(screen.getByRole('alert')).toHaveTextContent(/Too many failed attempts/i);
  });

  it('completes returning user login into active Bookings Dashboard', async () => {
    const user = userEvent.setup();
    render(<App initialAuthStep="entry" />);

    await user.type(screen.getByLabelText('Email'), 'aanya@example.com');
    await user.click(screen.getByRole('button', { name: 'Continue with Email' }));
    await user.type(screen.getByLabelText('Password'), 'Password@1');
    await user.click(screen.getByRole('button', { name: 'Log In' }));

    expect(screen.getByRole('heading', { name: 'Bookings' })).toBeInTheDocument();
    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();
    expect(screen.getByText('Rohan Mehta')).toBeInTheDocument();
    expect(screen.getAllByText('Kabir Singh').length).toBeGreaterThanOrEqual(1);
  });

  it('enforces new user password complexity (Page 23), required photo (Page 20), and taken username suggestions (Page 26)', async () => {
    const user = userEvent.setup();
    render(<App initialAuthStep="entry" />);

    await user.type(screen.getByLabelText('Email'), 'new.creator@example.com');
    await user.click(screen.getByRole('button', { name: 'Continue with Email' }));
    expect(screen.getByText('Create a password')).toBeInTheDocument();

    const newPw = screen.getByLabelText('Create a password');
    await user.type(newPw, 'weak123');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must be 8+ characters and include a letter, a number, and a symbol.'
    );
    expect(screen.getByRole('button', { name: 'Create Account' })).toBeDisabled();

    await user.clear(newPw);
    await user.type(newPw, 'Creator@2026');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByText('Complete your profile')).toBeInTheDocument();
    await user.type(screen.getByLabelText('First Name'), 'Aanya');
    await user.type(screen.getByLabelText('Last Name'), 'Kapoor');
    await user.type(screen.getByLabelText('Username'), 'maya');
    expect(screen.getByRole('alert')).toHaveTextContent('This username is already taken.');
    expect(screen.getByRole('button', { name: 'maya.kapoor' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'maya.kapoor' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent('A profile photo is required');
  });

  it('validates Mobile OTP flow with wrong code error (Page 25) and valid code verification (Page 19)', async () => {
    const user = userEvent.setup();
    render(<App initialAuthStep="entry" />);

    await user.click(screen.getByRole('button', { name: /Use Mobile Number/i }));
    await user.type(screen.getByLabelText('Mobile number'), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Send Code' }));

    expect(screen.getByText('Enter verification code')).toBeInTheDocument();
    expect(screen.getByText(/We sent a 6-digit code to \+91 98765 43210/i)).toBeInTheDocument();

    const wrongOtp = ['4', '8', '2', '9', '1', '6'];
    for (let i = 0; i < 6; i++) {
      await user.type(screen.getByLabelText(`Verification digit ${i + 1}`), wrongOtp[i]);
    }
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(screen.getByRole('alert')).toHaveTextContent("That code didn't match. Try again.");

    const validOtp = ['1', '2', '3', '4', '5', '6'];
    for (let i = 0; i < 6; i++) {
      const box = screen.getByLabelText(`Verification digit ${i + 1}`);
      await user.clear(box);
      await user.type(box, validOtp[i]);
    }
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(screen.getByText('Complete your profile')).toBeInTheDocument();
  });

  it('handles Side Panel (Page 48), Decline Modal + XSS sanitization + Undo Toast (Pages 50 & 57), Accept, and Cancel All (Page 58)', async () => {
    const user = userEvent.setup();
    render(<App initialView="dashboard" />);

    // Open side panel for Priya Sharma
    const viewButtons = screen.getAllByRole('button', { name: /View details/i });
    await user.click(viewButtons[0]);
    expect(screen.getByRole('dialog', { name: /Request details for Priya Sharma/i })).toBeInTheDocument();
    expect(screen.getByText(/Held safely until you accept/i)).toBeInTheDocument();

    // Decline from side panel
    const declineBtns = screen.getAllByRole('button', { name: 'Decline' });
    await user.click(declineBtns[declineBtns.length - 1]);
    expect(screen.getByText("Decline Priya's request?")).toBeInTheDocument();

    // Verify XSS stripping and 0/300 counter in Decline Modal
    const textarea = screen.getByLabelText(/Message for Priya/i);
    await user.type(textarea, '<script>alert(1)</script>Sorry!');
    expect((textarea as HTMLTextAreaElement).value).not.toContain('<');
    expect(screen.getByText(/\/ 300/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Decline request' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Request declined · Priya is refunded ₹1,500'
    );

    // Undo decline
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();

    // Accept Rohan Mehta -> moves to Upcoming
    const acceptButtons = screen.getAllByRole('button', { name: 'Accept' });
    await user.click(acceptButtons[1]);
    expect(screen.getByRole('status')).toHaveTextContent('Accepted Rohan Mehta');

    // Cancel all upcoming calls
    await user.click(screen.getByRole('button', { name: 'Cancel all upcoming calls' }));
    await user.click(screen.getByRole('button', { name: /Cancel all & refund/i }));
    expect(screen.getByText('No upcoming calls scheduled.')).toBeInTheDocument();
  });

  it('supports Availability editing (Page 70), Copy hours (Page 71), Unsaved guards (Pages 74 & 77), Unavailable Days conflict (Page 86), and Save toast (Pages 41-42)', async () => {
    const user = userEvent.setup();
    render(<App initialView="dashboard" />);

    await user.click(screen.getByRole('button', { name: /Manage availability & Pricing/i }));
    expect(screen.getByRole('heading', { name: /Availability & pricing/i })).toBeInTheDocument();

    // Add slot to Monday (Page 70)
    await user.click(screen.getByRole('button', { name: 'Add hours for Monday' }));
    await user.click(screen.getByRole('button', { name: 'Confirm new slot' }));
    expect(screen.getByText('7:00 – 9:00 PM')).toBeInTheDocument();

    // Switching to Pricing while dirty triggers Page 74 modal
    await user.click(screen.getByRole('button', { name: 'Pricing' }));
    expect(screen.getByText('Save changes to availability?')).toBeInTheDocument();
    expect(screen.getByText(/before you switch to Pricing/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Stay on Availability' }));

    // Leaving page while dirty triggers Page 77 modal
    const bookingsButtons = screen.getAllByRole('button', { name: 'Bookings' });
    await user.click(bookingsButtons[bookingsButtons.length - 1]);
    expect(screen.getByText(/If you leave now, these changes won't be saved/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Keep editing' }));

    // Add Unavailable Days Modal with conflict warning (Page 86)
    await user.click(screen.getByRole('button', { name: 'Add unavailable days' }));
    expect(screen.getByText(/2 booked calls fall on these days/i)).toBeInTheDocument();
    expect(screen.getByText('Ananya Rao')).toBeInTheDocument();
    expect(screen.getByText('Mamaearth')).toBeInTheDocument();
    const modalButtons = screen.getAllByRole('button', { name: 'Add unavailable days' });
    await user.click(modalButtons[modalButtons.length - 1]);
    expect(screen.getByText('Goa shoot')).toBeInTheDocument();

    // Save availability -> Saving... -> Saved green toast (Pages 41-42)
    await user.click(screen.getByRole('button', { name: 'Save availability' }));
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'Availability saved · Your booked calls stay as they are'
      )
    );
  });
});
