import React, {useState} from "react";

export type Buyer = {name:string; email:string; phone:string; postal:string; street:string};
export type Profile = Buyer & {avatar?:string; buyer?:Buyer};
type Field = {key:keyof Buyer; label:string; max:number; type?:string; pattern?:string};
const fields: Field[] = [
  {key:"name",label:"주문자명",max:50},
  {key:"email",label:"이메일",type:"email",max:200},
  {key:"phone",label:"전화번호",type:"tel",max:14,pattern:"0[0-9\\-]{9,13}"},
  {key:"postal",label:"우편번호",max:5,pattern:"[0-9]{5}"},
  {key:"street",label:"기본 주소",max:280},
];

export function ProfileForm({profile,save,busy,report}:{profile:Profile;save:(data:Buyer & {avatar:string})=>void;busy:boolean;report:(s:string)=>void}) {
  const [avatar,setAvatar]=useState(profile.avatar || "");
  const [reading,setReading]=useState(false);
  async function selectPhoto(file:File) {
    setReading(true);
    try {
      const image=await createImageBitmap(file);
      const canvas=document.createElement("canvas");
      canvas.width=canvas.height=160;
      const ctx=canvas.getContext("2d")!;
      const side=Math.min(image.width,image.height);
      ctx.fillStyle="white";ctx.fillRect(0,0,160,160);
      ctx.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,160,160);
      image.close();
      setAvatar(canvas.toDataURL("image/jpeg",0.8));
    } catch {report("사진을 읽을 수 없어요. JPG 또는 PNG 사진을 선택해주세요.");}
    finally {setReading(false);}
  }
  return <form className="checkout-form profile-editor" onSubmit={e=>{
    e.preventDefault();
    const values=Object.fromEntries(new FormData(e.currentTarget)) as Buyer;
    save({...values,avatar});
  }}>
    {avatar && <img className="profile-photo" src={avatar} alt="현재 프로필 사진"/>}
    <label>프로필 사진<input type="file" accept="image/jpeg,image/png,image/webp" disabled={reading || busy}
      onChange={e=>{const file=e.target.files?.[0];if(file) void selectPhoto(file);}}/></label>
    {avatar && <button type="button" disabled={reading || busy} onClick={()=>setAvatar("")}>사진 삭제</button>}
    {fields.map(f=><label key={f.key}>{f.key==="name"?"닉네임":f.label}
      <input name={f.key} defaultValue={profile[f.key] || ""} type={f.type} pattern={f.pattern}
        maxLength={f.key==="name"?40:f.max} required={f.key==="name" || f.key==="email"}/></label>)}
    <button className="primary" disabled={busy || reading}>프로필 저장</button>
  </form>
}

export function CheckoutFields({profile,busy}:{profile:Profile;busy:boolean}) {
  const [buyer,setBuyer]=useState<Buyer>(profile.buyer || profile);
  const [same,setSame]=useState(false);
  const [ship,setShip]=useState({name:"",phone:"",address:""});
  const [method,setMethod]=useState("card");
  const [confirm,setConfirm]=useState(false);
  const [terms,setTerms]=useState(false);
  const address=same?{name:buyer.name,phone:buyer.phone,address:[buyer.postal,buyer.street].filter(Boolean).join(" ")}:ship;
  return <>
    <h2>주문자 정보</h2>
    {fields.map(f=><label key={f.key}>{f.label}<input required name={"buyer_"+f.key}
      type={f.type} maxLength={f.max} minLength={f.key==="street"?5:undefined} pattern={f.pattern}
      value={buyer[f.key] || ""} onChange={e=>setBuyer({...buyer,[f.key]:e.target.value})}/></label>)}
    <h2>배송지 정보</h2>
    <label className="choice"><input type="checkbox" checked={same} onChange={e=>setSame(e.target.checked)}/>주문자와 동일</label>
    {(["name","phone","address"] as const).map((key,i)=><label key={key}>{["받는 분","연락처","배송 주소"][i]}
      <input name={key} type={key==="phone"?"tel":"text"} required readOnly={same}
        autoComplete={["shipping name","shipping tel","shipping street-address"][i]}
        maxLength={[50,14,300][i]} minLength={key==="address"?5:undefined}
        pattern={key==="phone"?fields[2].pattern:undefined}
        placeholder={["","010-1234-5678","주소와 상세 주소를 입력해주세요"][i]}
        value={address[key] || ""} onChange={e=>setShip({...ship,[key]:e.target.value})}/></label>)}
    <label>배송 요청사항<input name="note" maxLength={300} placeholder="선택 입력"/></label>
    <fieldset><legend>결제 수단</legend>
      {[["card","카드결제"],["transfer","무통장 입금"]].map(([id,label])=><label className="choice" key={id}>
        <input type="radio" name="method" value={id} checked={method===id} onChange={()=>setMethod(id)}/>{label}</label>)}
    </fieldset>
    {method==="transfer" && <fieldset><legend>현금영수증 발행</legend>
      <label className="choice"><input required type="radio" name="receipt" value="yes"/>신청</label>
      <label className="choice"><input required type="radio" name="receipt" value="no"/>신청안함</label>
    </fieldset>}
    <p className="payment-note">수업 시연용 모의 결제입니다. 실제 금액은 청구되지 않아요.</p>
    <label className="choice"><input type="checkbox" required checked={confirm} name="agreed"
      onChange={e=>{setConfirm(e.target.checked);setTerms(e.target.checked);}}/>위 주문 내용을 확인하였으며, 아래 모든 약관에 동의합니다.</label>
    <label className="choice"><input type="checkbox" required checked={terms} name="terms"
      onChange={e=>{setTerms(e.target.checked);if(!e.target.checked)setConfirm(false);}}/>[필수] 쇼핑몰 이용약관 동의</label>
    <button className="primary" disabled={busy || !confirm || !terms}>{busy?"주문 처리 중…":"모의 결제하기"}</button>
  </>
}
