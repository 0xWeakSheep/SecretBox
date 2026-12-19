#pragma version 0.4.3

struct Inbox:
    owner: address
    label: String[64]
    pubkey: bytes32
    total: uint256

event Delivered:
    inbox: indexed(uint256)
    number: uint256

count: public(uint256)
boxes: public(HashMap[uint256, Inbox])
letters: public(HashMap[uint256, HashMap[uint256, Bytes[2048]]])

@external
def register(label: String[64], pubkey: bytes32):
    assert len(label) > 0 and pubkey != empty(bytes32)
    self.count += 1
    self.boxes[self.count] = Inbox(owner=msg.sender, label=label, pubkey=pubkey, total=0)

@external
def deliver(i: uint256, ciphertext: Bytes[2048]):
    assert self.boxes[i].owner != empty(address)
    assert len(ciphertext) > 48
    self.boxes[i].total += 1
    self.letters[i][self.boxes[i].total] = ciphertext
    log Delivered(inbox=i, number=self.boxes[i].total)
