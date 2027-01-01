kubectl create deploy web --image=nginx:1.29-alpine --replicas=2; kubectl expose deploy web --type=NodePort --port=80; kubectl run bb --image=busybox:1.37 --command -- sleep 3600; kubectl run chet --image=busybox:1.37 -- sh -c 'echo loi cau hinh; exit 3'
kubectl rollout status deploy/web --timeout=50s; kubectl wait --for=condition=Ready pod/bb --timeout=20s; sleep 3
P=$(kubectl get svc web -o jsonpath={.spec.ports[0].nodePort}); C=$(kubectl get svc web -o jsonpath={.spec.clusterIP}); for n in node-0 node-1; do curl -sI --max-time 5 http://$n:$P | head -1; done
kubectl exec bb -- wget -qO- -T5 $C | sed -n 4p; kubectl logs bb >/dev/null && echo logs-ok
(kubectl port-forward deploy/web 8080:80 >/dev/null 2>&1 & sleep 3; curl -sI --max-time 5 http://127.0.0.1:8080 | head -1; kill $!)
echo "== NodeRestriction"; kubectl --kubeconfig=node-0.kubeconfig get secret 2>&1 | head -2; kubectl --kubeconfig=node-0.kubeconfig label node node-1 x=y 2>&1 | head -2
echo "== kubelet chết"; nut node-0 '/lab/bat.sh tat kubelet; crictl ps --name bb -q | wc -l; /lab/bat.sh kubelet'
kubectl get po -o wide | sed 's/   */  /g'; nut node-1 'ls /var/lib/cni/networks/bridge; ip route; tail -n 2 /var/log/kube-proxy.log | cut -c1-200'
