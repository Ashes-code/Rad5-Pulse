import { db, collection, addDoc, query, where, onSnapshot, orderBy } from './firebase';
import { CheckIn, ParticipationSignal, Reflection } from './types';

// Connection state management
let isCloudEnabled = true;
const listeners = new Set<(type: string) => void>();

const getLocalData = (key: string) => JSON.parse(localStorage.getItem(`pulse_${key}`) || '[]');
const setLocalData = (key: string, data: any[]) => localStorage.setItem(`pulse_${key}`, JSON.stringify(data));

const notifyListeners = (type: string) => {
  listeners.forEach(cb => cb(type));
};

export const getConnectionStatus = () => isCloudEnabled ? 'cloud' : 'local';

const handlePermissionError = (error: any) => {
  if (error.code === 'permission-denied' && isCloudEnabled) {
    console.warn("RAD5 Pulse: Firestore permissions insufficient. Switching to local-only mode to silence errors.");
    isCloudEnabled = false;
    notifyListeners('connection_change');
  }
};

export const syncSignals = (sessionId: string, callback: (signals: ParticipationSignal[]) => void) => {
  const handleLocal = () => {
    const data = getLocalData('signals').filter((s: any) => s.sessionId === sessionId);
    callback(data);
  };

  if (!isCloudEnabled) {
    listeners.add(handleLocal);
    handleLocal();
    return () => listeners.delete(handleLocal);
  }

  const q = query(
    collection(db, "signals"), 
    where("sessionId", "==", sessionId),
    orderBy("timestamp", "asc")
  );

  return onSnapshot(q, 
    (snapshot) => {
      const signals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ParticipationSignal));
      callback(signals);
    },
    handlePermissionError
  );
};

export const syncCheckIns = (sessionId: string, callback: (checkIns: CheckIn[]) => void) => {
  const handleLocal = () => {
    const data = getLocalData('checkIns').filter((c: any) => c.sessionId === sessionId);
    callback(data);
  };

  if (!isCloudEnabled) {
    listeners.add(handleLocal);
    handleLocal();
    return () => listeners.delete(handleLocal);
  }

  const q = query(collection(db, "checkIns"), where("sessionId", "==", sessionId));

  return onSnapshot(q, 
    (snapshot) => {
      const checkIns = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CheckIn));
      callback(checkIns);
    },
    handlePermissionError
  );
};

export const syncReflections = (sessionId: string, callback: (reflections: Reflection[]) => void) => {
  const handleLocal = () => {
    const data = getLocalData('reflections').filter((r: any) => r.sessionId === sessionId);
    callback(data);
  };

  if (!isCloudEnabled) {
    listeners.add(handleLocal);
    handleLocal();
    return () => listeners.delete(handleLocal);
  }

  const q = query(collection(db, "reflections"), where("sessionId", "==", sessionId));

  return onSnapshot(q, 
    (snapshot) => {
      const reflections = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reflection));
      callback(reflections);
    },
    handlePermissionError
  );
};

export const addCheckIn = async (checkIn: CheckIn) => {
  if (!isCloudEnabled) {
    const data = getLocalData('checkIns');
    data.push({ ...checkIn, id: `local_${Date.now()}` });
    setLocalData('checkIns', data);
    notifyListeners('checkIns');
    return;
  }
  try {
    await addDoc(collection(db, "checkIns"), checkIn);
  } catch (e: any) {
    handlePermissionError(e);
    if (!isCloudEnabled) addCheckIn(checkIn);
  }
};

export const addSignal = async (signal: ParticipationSignal) => {
  if (!isCloudEnabled) {
    const data = getLocalData('signals');
    data.push({ ...signal, id: `local_${Date.now()}` });
    setLocalData('signals', data);
    notifyListeners('signals');
    return;
  }
  try {
    await addDoc(collection(db, "signals"), signal);
  } catch (e: any) {
    handlePermissionError(e);
    if (!isCloudEnabled) addSignal(signal);
  }
};

export const addReflection = async (reflection: Reflection) => {
  if (!isCloudEnabled) {
    const data = getLocalData('reflections');
    data.push({ ...reflection, id: `local_${Date.now()}` });
    setLocalData('reflections', data);
    notifyListeners('reflections');
    return;
  }
  try {
    await addDoc(collection(db, "reflections"), reflection);
  } catch (e: any) {
    handlePermissionError(e);
    if (!isCloudEnabled) addReflection(reflection);
  }
};

window.addEventListener('storage', (e) => {
  if (e.key?.startsWith('pulse_')) {
    notifyListeners(e.key.replace('pulse_', ''));
  }
});