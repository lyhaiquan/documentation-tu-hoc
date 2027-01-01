NODE=$(kubectl get nodes -o jsonpath='{.items[0].metadata.name}')
kubectl create namespace ct47
timeout 20 kubectl get pods -A --field-selector spec.nodeName=$NODE --watch --output-watch-events &
sleep 2
kubectl -n ct47 run hong --image=busybox:1.37 --overrides="{\"spec\":{\"nodeName\":\"$NODE\"}}" -- sh -c 'exit 1'
wait
kubectl -n ct47 get pod hong            # cụm thật: CrashLoopBackOff, RESTARTS tăng dần
kubectl delete namespace ct47
