import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://your-project.supabase.co';
const supabaseKey = 'your-anon-key';

// For demo purposes, we'll use local storage as a mock database
const mockDatabase = {
  users: [],
  mood_entries: [],
  coping_mechanisms: [
    {
      id: 1,
      name: "Deep Breathing",
      description: "A simple breathing exercise to calm your mind",
      type: "breathing",
      content: "Breathe in for 4 counts, hold for 4, breathe out for 6. Repeat 5 times.",
      is_premium: false
    },
    {
      id: 2,
      name: "5-4-3-2-1 Grounding",
      description: "Use your senses to ground yourself in the present",
      type: "mindfulness",
      content: "Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.",
      is_premium: false
    },
    {
      id: 3,
      name: "Progressive Muscle Relaxation",
      description: "Release tension by progressively relaxing muscle groups",
      type: "relaxation",
      content: "Start with your toes, tense for 5 seconds then relax. Move up through each muscle group.",
      is_premium: true
    },
    {
      id: 4,
      name: "Positive Affirmations",
      description: "Boost your mood with empowering statements",
      type: "affirmation",
      content: "I am strong. I am capable. I can handle whatever comes my way. This feeling will pass.",
      is_premium: false
    },
    {
      id: 5,
      name: "Body Scan Meditation",
      description: "A guided meditation to increase body awareness",
      type: "meditation",
      content: "Lie down comfortably. Starting from your head, slowly scan down your body, noticing any sensations without judgment.",
      is_premium: true
    }
  ]
};

// Load from localStorage or initialize
const loadMockData = () => {
  const stored = localStorage.getItem('emotibuild_data');
  if (stored) {
    const data = JSON.parse(stored);
    Object.assign(mockDatabase, data);
  }
};

// Save to localStorage
const saveMockData = () => {
  localStorage.setItem('emotibuild_data', JSON.stringify(mockDatabase));
};

loadMockData();

// Mock Supabase client
export const supabase = {
  from: (table) => ({
    select: (columns = '*') => ({
      eq: (column, value) => ({
        single: async () => {
          const items = mockDatabase[table] || [];
          const item = items.find(item => item[column] === value);
          if (!item) {
            return { data: null, error: { code: 'PGRST116', message: 'No rows found' } };
          }
          return { data: item, error: null };
        }
      }),
      order: (column, options = {}) => ({
        eq: (filterColumn, filterValue) => ({
          async then(callback) {
            const items = mockDatabase[table] || [];
            const filtered = items.filter(item => item[filterColumn] === filterValue);
            const sorted = filtered.sort((a, b) => {
              if (options.ascending === false) {
                return new Date(b[column]) - new Date(a[column]);
              }
              return new Date(a[column]) - new Date(b[column]);
            });
            return callback({ data: sorted, error: null });
          }
        }),
        async then(callback) {
          const items = mockDatabase[table] || [];
          const sorted = items.sort((a, b) => {
            if (options.ascending === false) {
              return new Date(b[column]) - new Date(a[column]);
            }
            return new Date(a[column]) - new Date(b[column]);
          });
          return callback({ data: sorted, error: null });
        }
      }),
      async then(callback) {
        return callback({ data: mockDatabase[table] || [], error: null });
      }
    }),
    insert: (records) => ({
      select: () => ({
        single: async () => {
          const table_data = mockDatabase[table] || [];
          const newRecord = { 
            id: table_data.length + 1, 
            ...records[0],
            created_at: records[0].created_at || new Date().toISOString()
          };
          table_data.push(newRecord);
          saveMockData();
          return { data: newRecord, error: null };
        }
      })
    }),
    update: (updates) => ({
      eq: (column, value) => ({
        async then(callback) {
          const items = mockDatabase[table] || [];
          const index = items.findIndex(item => item[column] === value);
          if (index !== -1) {
            items[index] = { ...items[index], ...updates };
            saveMockData();
            return callback({ data: items[index], error: null });
          }
          return callback({ data: null, error: { message: 'No rows found' } });
        }
      })
    })
  })
};