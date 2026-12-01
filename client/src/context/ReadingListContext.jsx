import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';

const ReadingListContext = createContext(null);

const GUEST_STORAGE_KEY = 'readingList';

function getUserStorageKey(userId) {
  return `readingList_user_${userId}`;
}

function loadFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mergeUniqueBooks(primary, secondary) {
  const seen = new Set(primary.map((book) => book.id));
  const merged = [...primary];
  for (const book of secondary) {
    if (book && !seen.has(book.id)) {
      seen.add(book.id);
      merged.push(book);
    }
  }
  return merged;
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      if (!action.payload || state.some((b) => b.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK': {
      return state.filter((book) => book.id !== action.payload);
    }
    case 'CLEAR_LIST': {
      return [];
    }
    case 'SET_LIST': {
      return Array.isArray(action.payload) ? action.payload : [];
    }
    default:
      return state;
  }
}

function getInitialList() {
  try {
    const rawUser = localStorage.getItem('user');
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (user?.id) {
      return loadFromStorage(getUserStorageKey(user.id));
    }
  } catch {
    // Fallback to guest list
  }
  return loadFromStorage(GUEST_STORAGE_KEY);
}

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialList,
  );

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem('user');
      const user = rawUser ? JSON.parse(rawUser) : null;
      const key = user?.id
        ? getUserStorageKey(user.id)
        : GUEST_STORAGE_KEY;
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addBook = useCallback((book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  }, []);

  const removeBook = useCallback((bookId) => {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  const mergeGuestListOnLogin = useCallback((user) => {
    if (!user?.id) return;
    const guestItems = loadFromStorage(GUEST_STORAGE_KEY);
    const accountKey = getUserStorageKey(user.id);
    const accountItems = loadFromStorage(accountKey);
    const merged = mergeUniqueBooks(accountItems, guestItems);
    localStorage.setItem(accountKey, JSON.stringify(merged));
    localStorage.removeItem(GUEST_STORAGE_KEY);
    dispatch({ type: 'SET_LIST', payload: merged });
  }, []);

  return (
    <ReadingListContext.Provider
      value={{
        items,
        dispatch,
        addBook,
        removeBook,
        clearList,
        mergeGuestListOnLogin,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}
