import { supabase } from '@/integrations/supabase/client';

export const getUserCurrencyPreference = async (userId: string): Promise<string> => {
  try {
    console.log('Fetching currency preference for user:', userId);
    const { data, error } = await supabase
      .from('profiles')
      .select('currency_preference')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Error fetching user currency preference:', error);
      return 'USD'; // Default to USD if there's an error
    }

    const currency = data?.currency_preference || 'USD';
    console.log('Retrieved currency preference:', currency);
    return currency;
  } catch (error) {
    console.error('Error getting user currency preference:', error);
    return 'USD'; // Default to USD if there's an error
  }
};