import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock StudentWhiteboard with both default and named exports
jest.mock('./StudentWhiteboard', () => ({
  __esModule: true,
  default: () => <div data-testid="student-whiteboard" />,
  StudentWhiteboard: () => <div data-testid="student-whiteboard" />
}));

import { TeacherDashboard } from './TeacherDashboard';

describe('TeacherDashboard', () => {
  const defaultProps = {
    roomId: 'room-123',
    socket: { emit: jest.fn(), on: jest.fn(), off: jest.fn() },
    students: [
      { id: 's1', name: 'Alice', lines: [], lastActive: new Date(), status: 'active' as const },
      { id: 's2', name: 'Bob', lines: [], lastActive: new Date(), status: 'idle' as const }
    ]
  };

  it('renders action buttons and switches view mode', async () => {
    render(<TeacherDashboard {...defaultProps} />);

    // Use getByRole for better accessibility (heading)
    expect(screen.getByRole('heading', { name: /student boards/i })).toBeInTheDocument();
    
    // Check all action buttons exist
    expect(screen.getByRole('button', { name: /add page/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /share link/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /live quiz/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /draw & guess/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /spin question/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /rewards/i })).toBeInTheDocument();

    // Click view mode menu button (using aria-label)
    const menuButton = screen.getByRole('button', { name: /view mode/i });
    fireEvent.click(menuButton);

    // Click List View
    fireEvent.click(screen.getByRole('menuitem', { name: /list view/i }));

    // Wait for async update and check list view appears
    await waitFor(() => {
      expect(screen.getByText(/last active/i)).toBeInTheDocument();
    });
  });

  it('calls callbacks for teacher actions', () => {
    const onAddWhiteboardPage = jest.fn();
    const onShareRoomLink = jest.fn();
    const onStartLiveQuiz = jest.fn();
    const onStartDrawGuess = jest.fn();
    const onSpinWheelQuestion = jest.fn();
    const onShowRewards = jest.fn();

    render(
      <TeacherDashboard
        {...defaultProps}
        onAddWhiteboardPage={onAddWhiteboardPage}
        onShareRoomLink={onShareRoomLink}
        onStartLiveQuiz={onStartLiveQuiz}
        onStartDrawGuess={onStartDrawGuess}
        onSpinWheelQuestion={onSpinWheelQuestion}
        onShowRewards={onShowRewards}
      />
    );

    // Click all action buttons
    fireEvent.click(screen.getByRole('button', { name: /add page/i }));
    fireEvent.click(screen.getByRole('button', { name: /share link/i }));
    fireEvent.click(screen.getByRole('button', { name: /live quiz/i }));
    fireEvent.click(screen.getByRole('button', { name: /draw & guess/i }));
    fireEvent.click(screen.getByRole('button', { name: /spin question/i }));
    fireEvent.click(screen.getByRole('button', { name: /rewards/i }));

    // Verify all callbacks were called exactly once
    expect(onAddWhiteboardPage).toHaveBeenCalledTimes(1);
    expect(onShareRoomLink).toHaveBeenCalledTimes(1);
    expect(onStartLiveQuiz).toHaveBeenCalledTimes(1);
    expect(onStartDrawGuess).toHaveBeenCalledTimes(1);
    expect(onSpinWheelQuestion).toHaveBeenCalledTimes(1);
    expect(onShowRewards).toHaveBeenCalledTimes(1);
  });

  it('renders student cards in grid view', () => {
    render(<TeacherDashboard {...defaultProps} />);

    // Check students are displayed
    expect(screen.getByText(/alice/i)).toBeInTheDocument();
    expect(screen.getByText(/bob/i)).toBeInTheDocument();
    
    // Check status indicators
    expect(screen.getByText(/active/i)).toBeInTheDocument();
    expect(screen.getByText(/idle/i)).toBeInTheDocument();
  });

  it('expands student board when clicking expand button', async () => {
    render(<TeacherDashboard {...defaultProps} />);

    // Click expand button for first student
    const expandButtons = screen.getAllByRole('button', { name: /expand/i });
    fireEvent.click(expandButtons[0]);

    // Wait for modal to appear
    await waitFor(() => {
      expect(screen.getByTestId('student-whiteboard')).toBeInTheDocument();
    });
  });
});
