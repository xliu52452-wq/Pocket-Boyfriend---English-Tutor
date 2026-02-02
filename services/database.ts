
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://eveazerwmmdoavyzphib.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV2ZWF6ZXJ3bW1kb2F2eXpwaGliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzNzc3NjEsImV4cCI6MjA4NDk1Mzc2MX0.OIksxG0-O-UuzLb3h_xIod_gtUqsJ93esLGBI7_IRqg';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Saves a mistake and its correction to the Supabase database.
 * Returns the inserted row data including ID.
 */
export const saveToDatabase = async (mistake: string, correction: string) => {
  try {
    const { data, error } = await supabase
      .from('study_notes')
      .insert([
        { 
          mistake, 
          correction, 
          topic: 'Daily Practice',
          date: new Date().toISOString() 
        },
      ])
      .select();
    
    if (error) throw error;
    console.log('Initial progress saved.');
    return data ? data[0] : null;
  } catch (error) {
    console.error('Error saving to Supabase:', error);
    return null;
  }
};

/**
 * Updates an existing study note with a grammar rule.
 */
export const updateDatabaseWithRule = async (id: number, grammarRule: string) => {
  try {
    const { data, error } = await supabase
      .from('study_notes')
      .update({ grammar_rule: grammarRule })
      .eq('id', id);
    
    if (error) throw error;
    console.log('Grammar rule collected!');
    return data;
  } catch (error) {
    console.error('Error updating rule in Supabase:', error);
  }
};

/**
 * Fetches the custom roleplay scenarios from the database.
 */
export const fetchScenarios = async () => {
  try {
    const { data, error } = await supabase
      .from('user_scenarios')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching scenarios:', error);
    return [];
  }
};

/**
 * Adds a new custom roleplay scenario.
 */
export const addScenario = async (title: string) => {
  const emojis = ['🎭', '📦', '🏨', '🏢', '🚉', '🎬', '🏫', '🐕', '🚲', '🛒', '🎟️', '👔', '🏥'];
  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
  
  try {
    const { data, error } = await supabase
      .from('user_scenarios')
      .insert([{ title, emoji: randomEmoji }])
      .select();
    
    if (error) throw error;
    return data ? data[0] : null;
  } catch (error) {
    console.error('Error adding scenario:', error);
    return null;
  }
};

/**
 * Saves a word or phrase to the vocabulary table.
 */
export const saveVocabulary = async (wordData: {
  word: string;
  phonetic: string;
  definition_en: string;
  definition_cn: string;
  example: string;
  scenario?: string;
}) => {
  try {
    const { data, error } = await supabase
      .from('vocabulary')
      .insert([
        {
          ...wordData,
          created_at: new Date().toISOString()
        },
      ])
      .select();
    
    if (error) throw error;
    console.log('Vocabulary saved successfully.');
    return data ? data[0] : null;
  } catch (error) {
    console.error('Error saving vocabulary to Supabase:', error);
    return null;
  }
};

/**
 * Fetches reality logs for the current week to show streak progress.
 */
export const fetchWeeklyRealityLogs = async () => {
  try {
    const now = new Date();
    // Adjust to Monday as start of week (1 = Mon, 0 = Sun)
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(now.setDate(diff));
    startOfWeek.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('reality_logs')
      .select('*') // CRITICAL FIX: Selecting all columns so note and reaction are included
      .gte('created_at', startOfWeek.toISOString());
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching weekly logs:', error);
    return [];
  }
};

/**
 * Saves a reality check-in log.
 */
export const saveRealityLog = async (note: string, reaction: string) => {
  try {
    const { data, error } = await supabase
      .from('reality_logs')
      .insert([{ note, reaction, created_at: new Date().toISOString() }])
      .select();
    
    if (error) throw error;
    return data ? data[0] : null;
  } catch (error) {
    console.error('Error saving reality log:', error);
    return null;
  }
};
