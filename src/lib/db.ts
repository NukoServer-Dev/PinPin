import Keyv from 'keyv';
import KeyvSqlite from '@keyv/sqlite';

export const keyv = new Keyv({
  store: new KeyvSqlite('sqlite://./data.db'),
});