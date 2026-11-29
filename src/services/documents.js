import {supabase} from "../supabase.js";
const allowed=new Set(["application/pdf","image/png","image/jpeg","image/webp","text/plain","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.openxmlformats-officedocument.presentationml.presentation"]);
export async function uploadDepartmentFile(_storage,_db,file,meta,onProgress=()=>{}){
 if(!allowed.has(file.type))throw new Error("This file type is not allowed.");
 if(file.size>15*1024*1024)throw new Error("Files must be 15 MB or smaller.");
 const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
 const path=`${meta.department}/${meta.uid}/${crypto.randomUUID()}-${safe}`;
 const {error}=await supabase.storage.from("department-files").upload(path,file,{contentType:file.type,upsert:false});
 if(error)throw error;onProgress(100);
 const record={title:meta.title,category:meta.category,department:meta.department,ownerUid:meta.uid,fileName:file.name,storagePath:path,size:file.size,mimeType:file.type,createdAt:new Date().toISOString()};
 const {data,error:dbError}=await supabase.from("portal_records").insert({collection_name:"departmentFiles",payload:record,department:meta.department,owner_uid:meta.uid}).select("record_id").single();
 if(dbError){await supabase.storage.from("department-files").remove([path]);throw dbError;}
 return {id:data.record_id,path};
}
export async function listDepartmentFiles(_db,department){
 const {data,error}=await supabase.from("portal_records").select("record_id,payload").eq("collection_name","departmentFiles").eq("department",department).order("created_at",{ascending:false}).limit(100);
 if(error)throw error;
 return (data||[]).map(x=>({id:x.record_id,...x.payload}));
}
export async function downloadDepartmentFile(_storage,path){
 const {data,error}=await supabase.storage.from("department-files").download(path);if(error)throw error;return data;
}
