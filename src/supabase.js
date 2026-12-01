import {createClient} from "@supabase/supabase-js";
const url=import.meta.env.VITE_SUPABASE_URL;
const publishableKey=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const anonKey=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseKey=publishableKey||anonKey;
export const supabaseConfigured=!!(url&&supabaseKey);
export const supabase=supabaseConfigured?createClient(url,supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
export const auth=supabase?.auth||null;
export const db=supabase;
export const storage=supabase;

export function collection(_db,name){return {table:name};}
export function doc(_db,name,id){return {table:name,id};}
export function where(field,op,value){return {kind:"where",field,op,value};}
export function orderBy(field,direction="asc"){return {kind:"order",field,direction};}
export function limit(value){return {kind:"limit",value};}
export function query(ref,...constraints){return {ref,constraints};}
export function serverTimestamp(){return new Date().toISOString();}
const ownerOf=p=>p?.uid||p?.ownerUid||p?.createdBy||null;
const deptOf=p=>p?.department||null;
const wrapRow=row=>({id:row.record_id,data:()=>row.payload});
export async function addDoc(ref,payload){
 const record={record_id:crypto.randomUUID(),collection_name:ref.table,payload,department:deptOf(payload),owner_uid:ownerOf(payload),created_at:payload.createdAt||new Date().toISOString()};
 const {data,error}=await supabase.from("portal_records").insert(record).select("record_id").single();
 if(error)throw error;
 return {id:data.record_id};
}
export async function setDoc(_ref,payload){
 if(_ref.table==="users"){
  const values={id:_ref.id,name:payload.name||"",email:payload.email||"",matric_number:payload.matricNumber?String(payload.matricNumber).trim().toUpperCase():null,level:payload.level||null,application_status:payload.applicationStatus||"Not submitted"};
  const {error}=await supabase.from("profiles").upsert(values,{onConflict:"id"});
  if(error)throw error;return;
 }
 const record={record_id:_ref.id,collection_name:_ref.table,payload,department:deptOf(payload),owner_uid:ownerOf(payload),created_at:payload.createdAt||new Date().toISOString()};
 const {error}=await supabase.from("portal_records").upsert(record,{onConflict:"record_id"});
 if(error)throw error;
}
export async function getDoc(ref){
 if(ref.table==="users"){
  const {data,error}=await supabase.from("profiles").select("*").eq("id",ref.id).maybeSingle();
  if(error)throw error;
  let profile=data?{uid:data.id,name:data.name,email:data.email,matricNumber:data.matric_number,level:data.level,role:data.role,status:data.status,applicationStatus:data.application_status,department:data.department}:null;
  if(profile?.role==="member"){
   // Applicant accounts must never query the restricted membership register.
   // Members can read only their own row under the membership_records RLS policy.
   const {data:membership,error:membershipError}=await supabase.from("membership_records").select("membership_number,issued_at,verification_token,expires_at,regime_name,membership_year").eq("member_uid",ref.id).maybeSingle();
   if(membershipError)throw membershipError;
   if(membership)profile={...profile,membershipNumber:membership.membership_number,membershipIssuedAt:membership.issued_at,verificationToken:membership.verification_token,membershipExpiresAt:membership.expires_at,membershipRegimeName:membership.regime_name,membershipYear:membership.membership_year};
   const {data:currentRegime,error:regimeError}=await supabase.from("unit_regimes").select("regime_name").eq("status","active").maybeSingle();
   if(regimeError)throw regimeError;
   if(currentRegime)profile.currentRegimeName=currentRegime.regime_name;
  }
  return {exists:()=>!!profile,data:()=>profile,id:ref.id};
 }
 const {data,error}=await supabase.from("portal_records").select("*").eq("collection_name",ref.table).eq("record_id",ref.id).maybeSingle();
 if(error)throw error;
 return {exists:()=>!!data,data:()=>data?.payload,id:data?.record_id};
}
export async function getDocs(q){
 const ref=q.ref||q, constraints=q.constraints||[];
 let req=supabase.from("portal_records").select("*").eq("collection_name",ref.table);
 for(const c of constraints){
  if(c.kind==="where"){
   const col=c.field==="department"?"department":`payload->>${c.field}`;
   req=req.eq(col,String(c.value));
  }else if(c.kind==="order"){
   req=req.order(c.field==="createdAt"?"created_at":c.field,{ascending:c.direction!=="desc"});
  }else if(c.kind==="limit")req=req.limit(c.value);
 }
 const {data,error}=await req;
 if(error)throw error;
 const docs=(data||[]).map(wrapRow);
 return {docs,empty:docs.length===0,size:docs.length};
}
export async function updateDoc(_ref,patch){
 const {data,error}=await supabase.from("portal_records").select("*").eq("collection_name",_ref.table).eq("record_id",_ref.id).single();
 if(error)throw error;
 const payload={...data.payload,...patch};
 const {error:saveError}=await supabase.from("portal_records").update({payload,department:deptOf(payload),owner_uid:ownerOf(payload)}).eq("record_id",_ref.id);
 if(saveError)throw saveError;
}
export async function onAuthStateChanged(_auth,callback){
 const {data}=await supabase.auth.getSession();
 callback(data.session?.user?{...data.session.user,uid:data.session.user.id}:null,"INITIAL_SESSION");
 const {data:listener}=supabase.auth.onAuthStateChange((event,session)=>{const current=session?.user?{...session.user,uid:session.user.id}:null;Promise.resolve().then(()=>callback(current,event));});
 return ()=>listener.subscription.unsubscribe();
}
export async function signInWithEmailAndPassword(_auth,email,password){
 if(!supabase)throw new Error("Account services are not configured for this website. Please contact the Unit administrator.");
 const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;return {user:{...data.user,uid:data.user.id}};
}
function friendlySignupError(error){
 const message=String(error?.message||"").toLowerCase();
 const details=String(error?.details||"").toLowerCase();
 const constraint=String(error?.constraint||"").toLowerCase();
 const code=String(error?.code||"").toLowerCase();
 if(constraint.includes("matric")||message.includes("profiles_matric_number_unique_idx")||details.includes("profiles_matric_number_unique_idx")||message.includes("matric_number")&&(code==="23505"||message.includes("duplicate key"))){
  return new Error("This matriculation number is already registered. Please check the number and use your own correct matriculation number. If you already created an account with it, sign in instead.");
 }
 if(code==="user_already_exists"||message.includes("already registered")||message.includes("user already registered")||message.includes("email address is already")){
  return new Error("An account with this email address already exists. Please sign in or use the password reset option.");
 }
 if(code==="23505"||message.includes("duplicate key")||message.includes("unique constraint")){
  return new Error("Some of the details you entered have already been used for another account. Please check your email address and matriculation number.");
 }
 if(message.includes("invalid email"))return new Error("Please enter a valid email address.");
 if(message.includes("password"))return new Error("Please use a valid password with at least 8 characters.");
 return new Error("We could not create your account. Please check your details and internet connection, then try again. If the problem continues, contact the Unit administrator.");
}
export async function createUserWithEmailAndPassword(_auth,email,password,name,details={}){
 if(!supabase)throw new Error("Account services are not configured for this website. Please contact the Unit administrator.");
 let result;
 try{
  result=await supabase.auth.signUp({email,password,options:{emailRedirectTo:`${new URL(import.meta.env.BASE_URL,location.origin).toString()}?email_verified=1`,data:{full_name:name||"",matric_number:String(details.matricNumber||"").trim().toUpperCase(),level:String(details.level||"")}}});
 }catch(error){throw friendlySignupError(error)}
 const {data,error}=result;
 if(error)throw friendlySignupError(error);
 return {user:{...data.user,uid:data.user.id},session:data.session};
}
export async function syncApplicantMetadata(user){
 const metadata=user?.user_metadata||{};
 const values={};
 if(metadata.full_name)values.name=metadata.full_name;
 if(metadata.matric_number)values.matric_number=String(metadata.matric_number).trim().toUpperCase();
 if(metadata.level)values.level=String(metadata.level);
 if(!user?.id||!Object.keys(values).length)return;
 const {error}=await supabase.from("profiles").update(values).eq("id",user.id).eq("role","applicant").eq("status","Applicant");
 if(error)throw error;
}
export async function sendPasswordResetEmail(_auth,email){
 if(!supabase)throw new Error("Account services are not configured for this website. Please contact the Unit administrator.");
 const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+"/?recover=1"});if(error)throw error;
}
export async function updatePassword(newPassword){
 if(!supabase)throw new Error("Account services are not configured for this website. Please contact the Unit administrator.");
 if(typeof newPassword!=="string"||newPassword.length<8)throw new Error("Use a password with at least 8 characters.");
 const {data,error}=await supabase.auth.updateUser({password:newPassword});if(error)throw error;return data.user;
}
export async function signOut(_auth){if(!supabase)throw new Error("Account services are not configured for this website. Please contact the Unit administrator.");const {error}=await supabase.auth.signOut();if(error)throw error;}
export async function updateProfile(user,profile){
 if(!supabase.auth.getSession) return;
 const {data}=await supabase.auth.getSession();
 if(data.session){const {error}=await supabase.auth.updateUser({data:{display_name:profile.displayName}});if(error)throw error;}
}

export async function createRecruitmentBatch(regimeId,batchName){
 const {data,error}=await supabase.rpc("create_recruitment_batch",{p_regime_id:regimeId,p_batch_name:batchName});
 if(error)throw error;return data?.[0]||data;
}
export async function approveRegime(regimeId){
 const {error}=await supabase.rpc("approve_unit_regime",{p_regime_id:regimeId});if(error)throw error;
}
export async function issueMembershipNumber(memberUid,batchId){
 const {data,error}=await supabase.rpc("issue_membership_number",{p_member_uid:memberUid,p_batch_id:batchId});if(error)throw error;return data;
}

export async function updateApplicantApplicationStatus(status){
 const {data}=await supabase.auth.getUser();if(!data.user)throw new Error("Sign in required.");
 const {error}=await supabase.from("profiles").update({application_status:status}).eq("id",data.user.id).eq("role","applicant");
 if(error)throw error;
}
export async function approveApplicant(uid){
 const {error}=await supabase.rpc("approve_applicant",{p_applicant_uid:uid});if(error)throw error;
}

export async function archiveRegime(regimeId){
 const {error}=await supabase.rpc("archive_unit_regime",{p_regime_id:regimeId});if(error)throw error;
}
