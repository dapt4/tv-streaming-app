export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
  owner?: string;
}

export type PostPayload = Omit<Post, 'id'>;
export type PostPatch = Partial<PostPayload>;
