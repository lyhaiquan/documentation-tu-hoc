import java.io.*; import java.nio.file.*; import java.util.*; import java.util.concurrent.*; import java.util.stream.*;
import org.apache.kafka.clients.admin.*; import org.apache.kafka.clients.producer.*; import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.*; import org.apache.kafka.common.serialization.*; import org.apache.kafka.common.config.*;
import org.apache.kafka.metadata.storage.Formatter; import org.apache.kafka.server.common.*;
public class Do {
  static Process[] b=new Process[4]; static String BS="127.0.0.1:29091,127.0.0.1:29092,127.0.0.1:29093"; static long T0=System.nanoTime();
  static void in(String f,Object...a){ System.out.println(String.format(Locale.ROOT,"%8.3f  ",(System.nanoTime()-T0)/1e9)+String.format(Locale.ROOT,f,a)); }
  static void format(int i) throws Exception { Formatter f=new Formatter(); f.setClusterId("MkU3OEVBNTcwNTJENDM2Qg").setNodeId(i).setControllerListenerName("CONTROLLER").setMetadataLogDirectory("d"+i).addDirectory(new File("d"+i).getAbsolutePath()).setReleaseVersion(MetadataVersion.latestProduction()).setPrintStream(new PrintStream(OutputStream.nullOutputStream())); f.setMetadataLogDirectory(new File("d"+i).getAbsolutePath()); f.run(); }
  static void bat(int i) throws Exception { b[i]=new ProcessBuilder("java","-Xmx320m","-Xms128m","@cp.args","kafka.Kafka","b"+i+".properties").redirectErrorStream(true).redirectOutput(ProcessBuilder.Redirect.appendTo(new File("out/broker"+i+".log"))).start(); }
  static void giet(int i) throws Exception { b[i].destroyForcibly().waitFor(); }
  static Admin ad; 
  static TopicPartitionInfo pt(String t,int p) throws Exception { return ad.describeTopics(List.of(t)).allTopicNames().get(20,TimeUnit.SECONDS).get(t).partitions().get(p); }
  static String isr(String t,int p) throws Exception { var x=pt(t,p); return "leader="+(x.leader()==null?"-":x.leader().id())+" isr="+x.isr().stream().map(n->""+n.id()).collect(Collectors.joining(",")); }
  static void topic(String t,int p,Map<String,String> c) throws Exception { ad.createTopics(List.of(new NewTopic(t,p,(short)3).configs(c))).all().get(); Thread.sleep(1500); }
  static KafkaProducer<String,String> sx(Object...kv){ Properties q=new Properties(); q.put("bootstrap.servers",BS); q.put("key.serializer",StringSerializer.class); q.put("value.serializer",StringSerializer.class); for(int i=0;i<kv.length;i+=2)q.put(kv[i],kv[i+1].toString()); return new KafkaProducer<>(q); }
  static KafkaConsumer<String,String> tt(Object...kv){ Properties q=new Properties(); q.put("bootstrap.servers",BS); q.put("key.deserializer",StringDeserializer.class); q.put("value.deserializer",StringDeserializer.class); q.put("auto.offset.reset","earliest"); for(int i=0;i<kv.length;i+=2)q.put(kv[i],kv[i+1].toString()); return new KafkaConsumer<>(q); }
  static void chep(int br,String tp,String dich) throws Exception { Path d=Paths.get("out",dich); Files.createDirectories(d); try(var s=Files.list(Paths.get("d"+br,tp))){ for(Path p:(Iterable<Path>)s::iterator) try{Files.copy(p,d.resolve(p.getFileName()),StandardCopyOption.REPLACE_EXISTING);}catch(IOException e){in("không chép được %s",p.getFileName());} } }
  static long co(int br,String tp) throws Exception { try(var s=Files.list(Paths.get("d"+br,tp))){ return s.filter(p->p.toString().endsWith(".log")).mapToLong(p->p.toFile().length()).sum(); } }
  static String don(int i){ return String.format("{\"don\":%d,\"khach\":\"khach-%d\",\"tien\":%d}",100000+i,i%500,(i*7919L)%900000+10000); }
  public static void main(String[] a) throws Exception {
    Runtime.getRuntime().addShutdownHook(new Thread(()->{ for(var p:b) if(p!=null) p.destroyForcibly(); }));
    for(int i=1;i<=3;i++) if(!new File("d"+i).exists()) format(i);
    for(int i=1;i<=3;i++) bat(i);
    ad=Admin.create(Map.of("bootstrap.servers",BS)); while(true){ try{ if(ad.describeCluster().nodes().get(5,TimeUnit.SECONDS).size()==3)break; }catch(Exception e){} Thread.sleep(300);} in("3 broker sẵn sàng");
    for(String k:a){ in("### "+k); switch(k){ case "mot":mot();break; case "lo":lo();break; case "doan":doan();break; case "ack":ack();break; case "chet":chet("1");chet("all");break; case "isr":isrTest();break; case "hanh":hanh();break; case "mat":mat();break; case "min3":min3();break; case "nhom":nhom();break; } }
  }
  static void mot() throws Exception {
    topic("don-hang",3,Map.of("min.insync.replicas","2"));
    for(int p=0;p<3;p++) in("partition %d: %s",p,isr("don-hang",p));
    try(var s=sx("acks","all")){ for(int i=0;i<6;i++){ String k=i<4?"khach-42":"khach-"+(i+3); long t=System.nanoTime(); var m=s.send(new ProducerRecord<>("don-hang",k,don(i))).get(); in("gửi key=%s -> partition %d offset %d, key %d B value %d B, %.2f ms",k,m.partition(),m.offset(),m.serializedKeySize(),m.serializedValueSize(),(System.nanoTime()-t)/1e6);} }
    Thread.sleep(800); for(int br=1;br<=3;br++) for(int p=0;p<3;p++) chep(br,"don-hang-"+p,"mot/b"+br+"-p"+p);
  }
  static void lo() throws Exception {
    int N=100000; Object[][] kieu={{"tung-cai","batch.size",0,"linger.ms",0,"compression.type","none"},{"lo-16k","batch.size",16384,"linger.ms",5,"compression.type","none"},{"lo-128k-lz4","batch.size",131072,"linger.ms",10,"compression.type","lz4"},{"lo-128k-zstd","batch.size",131072,"linger.ms",10,"compression.type","zstd"}};
    for(var q:kieu){ String t="lo-"+q[0]; topic(t,1,Map.of()); Object[] kv=Arrays.copyOfRange(q,1,q.length); 
      try(var s=sx(kv)){ for(int i=0;i<2000;i++) s.send(new ProducerRecord<>(t,"khach-"+i%500,don(i))); s.flush();
        long c0=co(1,t+"-0"); var m0=metric(s,"request-total"); long t0=System.nanoTime(); for(int i=0;i<N;i++) s.send(new ProducerRecord<>(t,"khach-"+i%500,don(i))); s.flush(); double g=(System.nanoTime()-t0)/1e9; double rq=metric(s,"request-total")-m0; Thread.sleep(800);
        in("%-14s %d message %.2f s = %.0f msg/s, %.0f request, %.1f B/message trên đĩa",q[0],N,g,N/g,rq,(co(1,t+"-0")-c0)/(double)N); } }
  }
  static double metric(Producer<?,?> s,String n){ return s.metrics().entrySet().stream().filter(e->e.getKey().name().equals(n)&&e.getKey().group().equals("producer-metrics")).mapToDouble(e->((Number)e.getValue().metricValue()).doubleValue()).sum(); }
  static void doan() throws Exception {
    topic("doan",1,Map.of("segment.bytes","1048576"));
    try(var s=sx("batch.size",4096,"linger.ms",5)){ for(int i=0;i<60000;i++) s.send(new ProducerRecord<>("doan","khach-"+i%500,don(i))); s.flush(); }
    Thread.sleep(1000); chep(1,"doan-0","doan"); 
    try(var s=Files.list(Paths.get("d1","doan-0"))){ s.sorted().forEach(p->in("%s %d",p.getFileName(),p.toFile().length())); }
    var tp=new TopicPartition("doan",0);
    try(var c=tt()){ c.assign(List.of(tp)); c.seek(tp,0); c.poll(java.time.Duration.ofSeconds(5)); for(long o:new long[]{31234,59999,5,45678}){ c.seek(tp,o); long t=System.nanoTime(); var r=c.poll(java.time.Duration.ofSeconds(5)); var x=r.iterator().next(); in("seek %d -> offset %d %s, %.2f ms, %d bản ghi",o,x.offset(),x.value(),(System.nanoTime()-t)/1e6,r.count()); }
      for(int l=0;l<2;l++){ c.seekToBeginning(List.of(tp)); int n=0; long t=System.nanoTime(); while(n<60000) n+=c.poll(java.time.Duration.ofSeconds(1)).count(); in("đọc lại từ đầu lần %d: %d message %.0f ms",l+1,n,(System.nanoTime()-t)/1e6);} }
  }
  static void ack() throws Exception {
    topic("ack",1,Map.of("min.insync.replicas","2"));
    for(int v=0;v<2;v++) for(String k:new String[]{"0","1","all"}) try(var s=sx("acks",k,"enable.idempotence","false")){ double[] d=new double[3000]; for(int i=0;i<4000;i++){ long t=System.nanoTime(); s.send(new ProducerRecord<>("ack","k",don(i))).get(); if(i>=1000)d[i-1000]=(System.nanoTime()-t)/1e6; } Arrays.sort(d); in("lượt %d acks=%-3s p50 %.3f ms p99 %.3f ms p99.9 %.3f",v+1,k,d[1500],d[2970],d[2997]); }
  }
  static void chet(String acks) throws Exception {
    for(int l=1;l<=2;l++){ String t="chet-"+acks+"-"+l; topic(t,1,Map.of("min.insync.replicas","2")); int ld=pt(t,0).leader().id();
      var ok=ConcurrentHashMap.<Integer>newKeySet(); var loi=new ConcurrentHashMap<String,Integer>(); var tre=new java.util.concurrent.atomic.AtomicLong(); var cuoi=new java.util.concurrent.atomic.AtomicLong(System.nanoTime()); int i=0;
      long chetLuc=0; try(var s=sx("acks",acks,"enable.idempotence","false","retries",acks.equals("1")?0:2147483647,"linger.ms",0)){ long bd=System.nanoTime(); while(true){ double g=(System.nanoTime()-bd)/1e9; if(g>14)break; if(chetLuc==0&&g>2){ b[ld].destroyForcibly(); chetLuc=System.nanoTime(); } final int j=i++; s.send(new ProducerRecord<>(t,""+j,""+j),(m,e)->{ long n=System.nanoTime(); if(e==null){ ok.add(j); long x=n-cuoi.getAndSet(n); tre.accumulateAndGet(x,Math::max);} else loi.merge(e.getClass().getSimpleName(),1,Integer::sum); }); if(i%20==0)Thread.sleep(1); } }
      String sau=isr(t,0); var doc=new HashSet<Integer>(); int trung=0; var tp=new TopicPartition(t,0); try(var c=tt()){ c.assign(List.of(tp)); c.seekToBeginning(List.of(tp)); long end=c.endOffsets(List.of(tp)).get(tp); while(c.position(tp)<end) for(var r:c.poll(java.time.Duration.ofSeconds(1))) if(!doc.add(Integer.parseInt(r.value())))trung++; }
      long mat=ok.stream().filter(x->!doc.contains(x)).count(); in("acks=%s lượt %d: giết leader %d, gửi %d, báo OK %d, lỗi %s, mất dù đã báo OK %d, trùng %d, ngưng dài nhất %.0f ms, %s",acks,l,ld,i,ok.size(),loi,mat,trung,tre.get()/1e6,sau);
      b[ld].waitFor(); bat(ld); while(pt(t,0).isr().size()<3)Thread.sleep(300); Thread.sleep(1500); }
  }
  static void isrTest() throws Exception {
    topic("isr",1,Map.of("min.insync.replicas","2")); var x=pt("isr",0); int ld=x.leader().id(); int f1=x.replicas().get(1).id(),f2=x.replicas().get(2).id(); in("lúc đầu %s",isr("isr",0));
    try(var s=sx("acks","all","delivery.timeout.ms",4000,"request.timeout.ms",3000,"linger.ms",0)){ s.send(new ProducerRecord<>("isr","a","1")).get();
      for(int f:new int[]{f1,f2}){ long t=System.nanoTime(); giet(f); in("giết follower %d",f); String cu=""; for(int k=0;k<60;k++){ String m; try{m=isr("isr",0);}catch(Exception e){m="hỏi cụm lỗi "+e.getClass().getSimpleName();} if(!m.equals(cu)){ in("  +%.1f s %s",(System.nanoTime()-t)/1e9,m); cu=m; } long t2=System.nanoTime(); String r; try{ var m2=s.send(new ProducerRecord<>("isr","a","x")).get(); r="ghi được offset "+m2.offset(); }catch(ExecutionException e){ r="TỪ CHỐI "+e.getCause().getClass().getSimpleName()+": "+e.getCause().getMessage(); } double ms=(System.nanoTime()-t2)/1e6; if(ms>100||r.startsWith("TỪ")) in("  +%.1f s %s sau %.0f ms",(System.nanoTime()-t)/1e9,r,ms); if((System.nanoTime()-t)/1e9>14)break; Thread.sleep(200);} } }
    bat(f1);bat(f2); while(true){ try{ if(pt("isr",0).isr().size()==3)break; }catch(Exception e){} Thread.sleep(200);} in("bật lại: %s",isr("isr",0));
  }
  static void min3() throws Exception {
    topic("min3",1,Map.of("min.insync.replicas","3")); var x=pt("min3",0); int f=x.replicas().get(1).id(); in("lúc đầu %s, min.insync.replicas=3",isr("min3",0));
    try(var s=sx("acks","all","retries",0,"enable.idempotence","false")){ s.send(new ProducerRecord<>("min3","a","1")).get(); long t=System.nanoTime(); giet(f); in("giết follower %d",f);
      for(int i=0;i<5;i++){ long t2=System.nanoTime(); String r; try{ r="ghi được offset "+s.send(new ProducerRecord<>("min3","a","x")).get().offset(); }catch(ExecutionException e){ r="TỪ CHỐI "+e.getCause().getClass().getSimpleName()+": "+e.getCause().getMessage(); } in("  +%.1f s %s, chờ %.0f ms, %s",(System.nanoTime()-t)/1e9,r,(System.nanoTime()-t2)/1e6,isr("min3",0)); Thread.sleep(500);} }
    try(var c=tt()){ var tp=new TopicPartition("min3",0); c.assign(List.of(tp)); in("đọc vẫn được: %d bản ghi",c.poll(java.time.Duration.ofSeconds(5)).count()); }
    bat(f); while(pt("min3",0).isr().size()<3)Thread.sleep(300);
  }
  static void hanh() throws Exception {
    topic("don-hang-lon",3,Map.of("segment.bytes","1048576","min.insync.replicas","2")); final int X=93542;
    try(var s=sx("acks","all","batch.size",4096,"linger.ms",5)){ for(int i=0;i<180000;i++){ final int j=i; s.send(new ProducerRecord<>("don-hang-lon","khach-"+i%500,don(i)),(m,e)->{ if(j==X) in("message X: partition %d offset %d ts %d key %d value %d | %s",m.partition(),m.offset(),m.timestamp(),m.serializedKeySize(),m.serializedValueSize(),don(X)); }); } s.flush(); }
    Thread.sleep(1200); for(int br=1;br<=3;br++) for(int p=0;p<3;p++) chep(br,"don-hang-lon-"+p,"hanh/b"+br+"-p"+p); for(int p=0;p<3;p++) in("partition %d %s",p,isr("don-hang-lon",p));
  }
  static void mat() throws Exception {
    for(String acks:new String[]{"1","all"}){ String t="mat-"+acks; topic(t,1,Map.of("min.insync.replicas","2")); var x=pt(t,0); int ld=x.leader().id(),f1=x.replicas().get(1).id(),f2=x.replicas().get(2).id(); int ok=0,loi=0;
      try(var s=sx("acks",acks,"enable.idempotence","false","retries",0,"delivery.timeout.ms",3000,"request.timeout.ms",2500,"linger.ms",0)){ for(int i=0;i<100;i++) s.send(new ProducerRecord<>(t,"k","truoc-"+i)).get();
        b[f1].destroyForcibly(); b[f2].destroyForcibly(); b[f1].waitFor(); b[f2].waitFor(); var fs=new ArrayList<Future<RecordMetadata>>(); for(int i=0;i<1000;i++) fs.add(s.send(new ProducerRecord<>(t,"k","sau-"+i))); for(var f:fs) try{f.get();ok++;}catch(Exception e){loi++;} }
      in("acks=%s: hai follower chết rồi mới gửi 1000 message: báo OK %d, báo lỗi %d",acks,ok,loi); giet(ld); bat(f1); bat(f2); in("giết leader %d, bật lại hai follower",ld);
      while(true){ try{ var l=pt(t,0).leader(); if(l!=null&&l.id()!=ld)break; }catch(Exception e){} Thread.sleep(300);} bat(ld); while(true){ try{ if(pt(t,0).isr().size()==3)break;}catch(Exception e){} Thread.sleep(300);}
      var tp=new TopicPartition(t,0); int tr=0,sa=0; try(var c=tt()){ c.assign(List.of(tp)); c.seekToBeginning(List.of(tp)); long end=c.endOffsets(List.of(tp)).get(tp); while(c.position(tp)<end) for(var r:c.poll(java.time.Duration.ofSeconds(1))) if(r.value().startsWith("sau"))sa++; else tr++; }
      in("  đọc lại sau khi cả 3 broker sống: còn %d/100 cũ, %d/1000 mới, %s",tr,sa,isr(t,0)); }
  }
  static void nhom() throws Exception {
    topic("viec",3,Map.of()); try(var s=sx()){ for(int i=0;i<900;i++) s.send(new ProducerRecord<>("viec","khach-"+i%500,don(i))); }
    var chay=new ConcurrentHashMap<Integer,Thread>(); var dung=ConcurrentHashMap.<Integer>newKeySet();
    for(int i=1;i<=4;i++){ final int id=i; Thread th=new Thread(()->{ try(var c=tt("group.id","kho-hang","client.id","may-"+id,"max.poll.records",50,"enable.auto.commit","false")){ c.subscribe(List.of("viec"),new ConsumerRebalanceListener(){ public void onPartitionsRevoked(Collection<TopicPartition> p){ in("máy %d trả %s",id,p);} public void onPartitionsAssigned(Collection<TopicPartition> p){ in("máy %d nhận %s",id,p);} }); while(!dung.contains(id)){ var r=c.poll(java.time.Duration.ofMillis(200)); if(r.count()>0){ c.commitSync(); } } } }); th.start(); chay.put(i,th); Thread.sleep(3500); }
    dung.add(1); Thread.sleep(3500); var of=ad.listConsumerGroupOffsets("kho-hang").partitionsToOffsetAndMetadata().get(); in("offset đã commit %s",of); dung.addAll(List.of(2,3,4)); for(var t:chay.values())t.join();
    for(int p=0;p<3;p++) if(co(1,"__consumer_offsets-"+p)>0) chep(1,"__consumer_offsets-"+p,"nhom/p"+p);
  }
}
