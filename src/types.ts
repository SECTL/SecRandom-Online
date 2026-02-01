export interface BaseItem {
  name: string;
}

export interface RollcallData {
  id?: string;
  gender?: string;
  group?: string;
  exist?: boolean;
}

export interface LotteryData {
  id?: string;
  weight?: number;
  sequence?: string;
  exist?: boolean;
}

export interface RollcallItem extends BaseItem {
  data: RollcallData;
}

export interface LotteryItem extends BaseItem {
  data: LotteryData;
}

export type ListItem = RollcallItem | LotteryItem;

export interface List {
  id: string;
  name: string;
  items: ListItem[];
  type?: 'rollcall' | 'lottery';
}

export interface DrawRecord {
  id: string;
  listName: string;
  items: ListItem[];
  time: string;
  type?: 'rollcall' | 'lottery';
}
