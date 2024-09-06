import LocalStorageService from './local-storage';
import SessionStorageService from './session-storage';

export const localStorage = new LocalStorageService();
export const sessionStorage = new SessionStorageService();
