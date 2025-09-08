import React from 'react';

const AppShell = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-600 to-pink-500">
      <div className="container mx-auto">
        {children}
      </div>
    </div>
  );
};

export default AppShell;