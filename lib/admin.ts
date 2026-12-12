export const briefStatuses=['New','Reviewed','Waiting','Closed'] as const;
export type AdminIdentity={email:string;name:string;role:'owner'|'admin'};
export type AdminMember={email:string;active:boolean;revision:number;updatedAt:string;updatedBy:string};
export type AdminBrief={id:string;userId:string;name:string;email:string;brief:string;consent:string;createdAt:string;review:{status:string;notes:string;revision:number;updatedAt:string;updatedBy:string}};
export type AdminSummary={user:AdminIdentity;counts:{assessments:number;newLeads:number;contactable:number;outcomes:number;briefs:number;openBriefs:number};activity:{id:string;actor:string;action:string;target:string;createdAt:string}[]};
