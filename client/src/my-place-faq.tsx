import React,{useEffect,useState} from "react";
import {api} from "./shop-api-client";

type Question={id:string;question:string;answer:string};
type Inquiry={id:string;title:string;body:string;answer:string|null};

export function MyPlaceFaq(){
  const [questions,setQuestions]=useState<Question[]>([]);
  const [inquiries,setInquiries]=useState<Inquiry[]>([]);
  const [writing,setWriting]=useState(false);
  const [saving,setSaving]=useState(false);
  const [loading,setLoading]=useState(true);
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    let current=true;
    Promise.all([api("faqs"),api("inquiries/mine")]).then(([faq,mine])=>{
      if(current){setQuestions(faq);setInquiries(mine);}
    }).catch(e=>{if(current)setNotice(e.message);}).finally(()=>{if(current)setLoading(false);});
    return ()=>{current=false};
  },[]);
  return <section className="place-card">
    <h2>자주 묻는 질문</h2>
    {questions.map(q=><details key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}
    {!loading && !questions.length && <p>등록된 FAQ가 없습니다.</p>}
    <div className="place-section-title"><h2>내 문의</h2><button className="text-button" onClick={()=>setWriting(true)} disabled={writing || loading}>글쓰기</button></div>
    {writing && <form className="checkout-form" onSubmit={async e=>{
      e.preventDefault();if(saving)return;
      const data=new FormData(e.currentTarget);
      const title=String(data.get("title")).trim(), body=String(data.get("body")).trim();
      setSaving(true);setNotice("");
      try{
        const row=await api("inquiries","POST",{title,body,private:true});
        setInquiries(previous=>[{id:row.id,title,body,answer:null},...previous]);
        setWriting(false);setNotice("비공개 문의를 접수했어요.");
      }catch(error){setNotice((error as Error).message);}finally{setSaving(false);}
    }}>
      <label>문의 제목<input name="title" required maxLength={160}/></label>
      <label>문의 내용<textarea name="body" rows={5} required maxLength={4000}/></label>
      <div><button className="filled" disabled={saving}>문의 등록</button> <button type="button" disabled={saving} onClick={()=>setWriting(false)}>취소</button></div>
    </form>}
    {notice && <p role="status">{notice}</p>}
    {inquiries.map(q=><details key={q.id}><summary>{q.title} · {q.answer?"답변 완료":"답변 대기"}</summary><p>{q.body}</p>{q.answer && <p>답변 · {q.answer}</p>}</details>)}
    {!loading && !inquiries.length && <p>작성한 문의가 없습니다.</p>}
  </section>
}
