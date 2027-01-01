package main

import "hash/fnv"

func Bucket(flag, userID string) uint32 {
	f := fnv.New32a()
	f.Write([]byte(flag + ":" + userID))
	h := f.Sum32()
	h = (h ^ h>>16) * 0x85ebca6b
	h = (h ^ h>>13) * 0xc2b2ae35
	return (h ^ h>>16) % 10000 // Bucket("ship-v2", "u18") == 480
}

func main(){ println(Bucket("ship-v2","u18"), Bucket("ship-v2","u2")) }
