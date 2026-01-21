export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  address:Array<string>;
  isVerified:boolean;
  status:number;
  createdAt: Date;
  updatedAt: Date;
}
