# @callstack/repack-plugin-reanimated

## 5.6.0

No changes in this release.

## 5.5.1

No changes in this release.

## 5.5.0

No changes in this release.

## 5.4.6

No changes in this release.

## 5.4.5

No changes in this release.

## 5.4.4

No changes in this release.

## 5.4.3

No changes in this release.

## 5.4.2

## 5.4.1

### Patch Changes

- [#1476](https://github.com/callstack/repack/pull/1476) [`5bb41f0`](https://github.com/callstack/repack/commit/5bb41f045f43d935fc79b153f889a1195a0f19ad) Thanks [@whydidoo](https://github.com/whydidoo)! - Support React Native 0.88's Flow parser in Babel loaders, native component codegen, and Reanimated transforms while retaining Hermes parser compatibility with older React Native presets.

## 5.4.0

## 5.3.0

## 5.2.5

### Patch Changes

- Updated dependencies [[`1705f2a`](https://github.com/callstack/repack/commit/1705f2ac1f687e235a7f41f46bd53d833b8136ab), [`60e6a17`](https://github.com/callstack/repack/commit/60e6a1709e1b21b56d3202e95a9ed08e17da0926), [`b4178c2`](https://github.com/callstack/repack/commit/b4178c23c43db7fe64e8795e871bd54f7291ec20), [`d0058e2`](https://github.com/callstack/repack/commit/d0058e224bbe62781515fb1707154ce08b5394eb)]:
  - @callstack/repack@5.2.5

## 5.2.4

### Patch Changes

- [#1351](https://github.com/callstack/repack/pull/1351) [`6085a1dfa36ed217b27ec0373e5481c820bd6714`](https://github.com/callstack/repack/commit/6085a1dfa36ed217b27ec0373e5481c820bd6714) Thanks [@jbroma](https://github.com/jbroma)! - Suppress non-actionable critical dependency warnings from `react-native-worklets` and legacy `react-native-reanimated` `initializers` modules during dev server builds.

- Updated dependencies [[`cbfcfd0700fe01233c7ff61e37bdbd48a3d887ea`](https://github.com/callstack/repack/commit/cbfcfd0700fe01233c7ff61e37bdbd48a3d887ea), [`cc943dd42a97c0ca63a664411b97cc5413b5502f`](https://github.com/callstack/repack/commit/cc943dd42a97c0ca63a664411b97cc5413b5502f), [`4023cc7503fae96c82a8d35df9434648d1bb9cae`](https://github.com/callstack/repack/commit/4023cc7503fae96c82a8d35df9434648d1bb9cae), [`7ee1b83fac97aeaf1b0727b2fadf58c7dc3fdb6a`](https://github.com/callstack/repack/commit/7ee1b83fac97aeaf1b0727b2fadf58c7dc3fdb6a), [`a224e84354855bfc923009cab31f887c0e3452c9`](https://github.com/callstack/repack/commit/a224e84354855bfc923009cab31f887c0e3452c9), [`b083b9d62d873388c4dd6b8165072cc4fbf6bee1`](https://github.com/callstack/repack/commit/b083b9d62d873388c4dd6b8165072cc4fbf6bee1)]:
  - @callstack/repack@5.2.4

## 5.2.3

### Patch Changes

- Updated dependencies [[`8964e05a5b4db0f0b8f2f4d4efea5a48f4d3a44a`](https://github.com/callstack/repack/commit/8964e05a5b4db0f0b8f2f4d4efea5a48f4d3a44a)]:
  - @callstack/repack@5.2.3

## 5.2.2

### Patch Changes

- Updated dependencies [[`bc3ac46bfc6f025345caf194082249fa572655ad`](https://github.com/callstack/repack/commit/bc3ac46bfc6f025345caf194082249fa572655ad)]:
  - @callstack/repack@5.2.2

## 5.2.1

### Patch Changes

- Updated dependencies [[`2598d36331f8515f94d193fd52caf1214a9af7e1`](https://github.com/callstack/repack/commit/2598d36331f8515f94d193fd52caf1214a9af7e1), [`b289722d50bac6e571a96337699ad5c543e6064a`](https://github.com/callstack/repack/commit/b289722d50bac6e571a96337699ad5c543e6064a), [`1e6cd166871a0a593e909cf91d8bc741cdea44b4`](https://github.com/callstack/repack/commit/1e6cd166871a0a593e909cf91d8bc741cdea44b4)]:
  - @callstack/repack@5.2.1

## 5.2.0

### Minor Changes

- [#1226](https://github.com/callstack/repack/pull/1226) [`396593afc992cd0357b49de08d6cdb0df89e3c9d`](https://github.com/callstack/repack/commit/396593afc992cd0357b49de08d6cdb0df89e3c9d) Thanks [@jbroma](https://github.com/jbroma)! - Reanimated Plugin: Add support for Reanimated 4

- [#1206](https://github.com/callstack/repack/pull/1206) [`d41d7a39c2627256eeaea314fecafcca3692c906`](https://github.com/callstack/repack/commit/d41d7a39c2627256eeaea314fecafcca3692c906) Thanks [@jbroma](https://github.com/jbroma)! - ReanimatedPlugin: skip running the loader when `babel-swc-loader` is detected as part of loader chain

- [#1269](https://github.com/callstack/repack/pull/1269) [`58a459f478e6bf6cc94f5add7f6fd1608092d554`](https://github.com/callstack/repack/commit/58a459f478e6bf6cc94f5add7f6fd1608092d554) Thanks [@jbroma](https://github.com/jbroma)! - Allow passing babel plugin options to RepackPluginReanimated

### Patch Changes

- [#1269](https://github.com/callstack/repack/pull/1269) [`58a459f478e6bf6cc94f5add7f6fd1608092d554`](https://github.com/callstack/repack/commit/58a459f478e6bf6cc94f5add7f6fd1608092d554) Thanks [@jbroma](https://github.com/jbroma)! - Ensure react-native-worklets is installed when using Reanimated >=4

- [#1270](https://github.com/callstack/repack/pull/1270) [`ece451c750a42c0c6591c488f6afc144bffcfdb8`](https://github.com/callstack/repack/commit/ece451c750a42c0c6591c488f6afc144bffcfdb8) Thanks [@jbroma](https://github.com/jbroma)! - ReanimatedPlugin: add option to disable transforms. This is useful when using `babel-swc-loader` or `babel-loader`

- Updated dependencies [[`e480ed6dd21cabc114601e8d42afd936ad2a6d75`](https://github.com/callstack/repack/commit/e480ed6dd21cabc114601e8d42afd936ad2a6d75), [`7db4e4118eeaf119c742a2a477aa773155f5eba9`](https://github.com/callstack/repack/commit/7db4e4118eeaf119c742a2a477aa773155f5eba9), [`b15b7d77a60747c11d82fd9f7cf56833527e4caa`](https://github.com/callstack/repack/commit/b15b7d77a60747c11d82fd9f7cf56833527e4caa), [`396593afc992cd0357b49de08d6cdb0df89e3c9d`](https://github.com/callstack/repack/commit/396593afc992cd0357b49de08d6cdb0df89e3c9d), [`51d44f37790c081d19407724e6bdbb40cbd561ec`](https://github.com/callstack/repack/commit/51d44f37790c081d19407724e6bdbb40cbd561ec), [`f2b5f23853c58cf1bd4b300888229635917d9c6a`](https://github.com/callstack/repack/commit/f2b5f23853c58cf1bd4b300888229635917d9c6a), [`b15b7d77a60747c11d82fd9f7cf56833527e4caa`](https://github.com/callstack/repack/commit/b15b7d77a60747c11d82fd9f7cf56833527e4caa), [`47bf30cc7814f969ba69bedd814ccf4c21320c44`](https://github.com/callstack/repack/commit/47bf30cc7814f969ba69bedd814ccf4c21320c44), [`d41d7a39c2627256eeaea314fecafcca3692c906`](https://github.com/callstack/repack/commit/d41d7a39c2627256eeaea314fecafcca3692c906), [`7dbf991677ec350bfb7b75a187c0101f20bdadf0`](https://github.com/callstack/repack/commit/7dbf991677ec350bfb7b75a187c0101f20bdadf0), [`d41d7a39c2627256eeaea314fecafcca3692c906`](https://github.com/callstack/repack/commit/d41d7a39c2627256eeaea314fecafcca3692c906), [`b15b7d77a60747c11d82fd9f7cf56833527e4caa`](https://github.com/callstack/repack/commit/b15b7d77a60747c11d82fd9f7cf56833527e4caa), [`023a4a92c009cf92eba6c7ca133645a72be0a569`](https://github.com/callstack/repack/commit/023a4a92c009cf92eba6c7ca133645a72be0a569), [`27c6e2246345cb8b0f19f832e71bedf2fd733e08`](https://github.com/callstack/repack/commit/27c6e2246345cb8b0f19f832e71bedf2fd733e08), [`1e7d43dd302daaea4ea26be9b1b792aa7ce905a3`](https://github.com/callstack/repack/commit/1e7d43dd302daaea4ea26be9b1b792aa7ce905a3), [`e613c04cfc7e472d5555ac0795c31702f6978b1e`](https://github.com/callstack/repack/commit/e613c04cfc7e472d5555ac0795c31702f6978b1e), [`b28d2b20c36cb0994ba300115a7eea360398c700`](https://github.com/callstack/repack/commit/b28d2b20c36cb0994ba300115a7eea360398c700), [`cc9c132dd29380b8e63b4b2c266d1de9c513100e`](https://github.com/callstack/repack/commit/cc9c132dd29380b8e63b4b2c266d1de9c513100e), [`9c54343e4f93a185f4fe2d176360a05521ea5358`](https://github.com/callstack/repack/commit/9c54343e4f93a185f4fe2d176360a05521ea5358), [`c7bb829fb19b154fe7d45ea25fd12439e0ea1749`](https://github.com/callstack/repack/commit/c7bb829fb19b154fe7d45ea25fd12439e0ea1749), [`4de8bef827e6d3f7898f61425866ef4522d5a304`](https://github.com/callstack/repack/commit/4de8bef827e6d3f7898f61425866ef4522d5a304), [`02862e93bc31c5c478341abeefd52d16388d1341`](https://github.com/callstack/repack/commit/02862e93bc31c5c478341abeefd52d16388d1341), [`a9ac9f2d66a8101dc61dca950898d2fcd707b89c`](https://github.com/callstack/repack/commit/a9ac9f2d66a8101dc61dca950898d2fcd707b89c), [`0f3757147669652b30b9a5b0cc99f9e7a1cee0a8`](https://github.com/callstack/repack/commit/0f3757147669652b30b9a5b0cc99f9e7a1cee0a8), [`c53900dc070bf34b15ef6b36fccbfaf373d67e5e`](https://github.com/callstack/repack/commit/c53900dc070bf34b15ef6b36fccbfaf373d67e5e), [`d41d7a39c2627256eeaea314fecafcca3692c906`](https://github.com/callstack/repack/commit/d41d7a39c2627256eeaea314fecafcca3692c906), [`ecab9586c9e0af8ba3b5ebb9fe001b1cc46ec82f`](https://github.com/callstack/repack/commit/ecab9586c9e0af8ba3b5ebb9fe001b1cc46ec82f), [`5867b52a121dd3d9ef9591258e2013e660502b6c`](https://github.com/callstack/repack/commit/5867b52a121dd3d9ef9591258e2013e660502b6c), [`1b71dcfd87d050c0979c054fc6a4c02128821c15`](https://github.com/callstack/repack/commit/1b71dcfd87d050c0979c054fc6a4c02128821c15), [`03e10658bfa05d75fbd096376c8453dcf655ad94`](https://github.com/callstack/repack/commit/03e10658bfa05d75fbd096376c8453dcf655ad94), [`075c7977f41359618a89eb0249125d0b642f654e`](https://github.com/callstack/repack/commit/075c7977f41359618a89eb0249125d0b642f654e), [`0afd84b8b2b1909fbcafe9792ea656e622ff37e7`](https://github.com/callstack/repack/commit/0afd84b8b2b1909fbcafe9792ea656e622ff37e7), [`90e58901670e1327f4054be7e20fe3f6e2845946`](https://github.com/callstack/repack/commit/90e58901670e1327f4054be7e20fe3f6e2845946), [`2fdeed7abb6c4ed9d1a0d58839ae4287427b837c`](https://github.com/callstack/repack/commit/2fdeed7abb6c4ed9d1a0d58839ae4287427b837c), [`ece451c750a42c0c6591c488f6afc144bffcfdb8`](https://github.com/callstack/repack/commit/ece451c750a42c0c6591c488f6afc144bffcfdb8), [`6201bcd1c25673c4bf5a6fa194c6da022da55f2d`](https://github.com/callstack/repack/commit/6201bcd1c25673c4bf5a6fa194c6da022da55f2d), [`2590cd86ad57d68ec1573173d48ba4e101d7740b`](https://github.com/callstack/repack/commit/2590cd86ad57d68ec1573173d48ba4e101d7740b), [`bd8f287ddc69010bd5a02a93c9248ee94efcd283`](https://github.com/callstack/repack/commit/bd8f287ddc69010bd5a02a93c9248ee94efcd283), [`e0ffbc0816240150c13ec9008e8a14593177ecb5`](https://github.com/callstack/repack/commit/e0ffbc0816240150c13ec9008e8a14593177ecb5), [`38d8d1e0b477227af6d64ab287d38556e1b73222`](https://github.com/callstack/repack/commit/38d8d1e0b477227af6d64ab287d38556e1b73222)]:
  - @callstack/repack@5.2.0

## 5.1.3

### Patch Changes

- Updated dependencies [[`768e36f152a3ff0cb0ddc69e3d37520f4b3bfeb0`](https://github.com/callstack/repack/commit/768e36f152a3ff0cb0ddc69e3d37520f4b3bfeb0), [`175a60a715a3fb863955fb95af1e0131b265966d`](https://github.com/callstack/repack/commit/175a60a715a3fb863955fb95af1e0131b265966d), [`50469664221bf9d7fe49fb27b3dd265ba18d463b`](https://github.com/callstack/repack/commit/50469664221bf9d7fe49fb27b3dd265ba18d463b)]:
  - @callstack/repack@5.1.3

## 5.1.2

### Patch Changes

- Updated dependencies []:
  - @callstack/repack@5.1.2

## 5.1.1

### Patch Changes

- Updated dependencies [[`897dc5a9c3568dfdff22eacc43a918f060c8426f`](https://github.com/callstack/repack/commit/897dc5a9c3568dfdff22eacc43a918f060c8426f)]:
  - @callstack/repack@5.1.1

## 5.1.0

### Patch Changes

- Updated dependencies [[`b98e72f`](https://github.com/callstack/repack/commit/b98e72fda05f3f4dcdab0430165a4cdf698dd584)]
  - @callstack/repack@5.1.0

## 5.1.0-rc.0

### Patch Changes

- Updated dependencies [[`b98e72f`](https://github.com/callstack/repack/commit/b98e72fda05f3f4dcdab0430165a4cdf698dd584)]
  - @callstack/repack@5.1.0-rc.0

## 5.0.6

### Patch Changes

- Updated dependencies [[`b98e72f`](https://github.com/callstack/repack/commit/b98e72fda05f3f4dcdab0430165a4cdf698dd584), [`b98e72f`](https://github.com/callstack/repack/commit/b98e72fda05f3f4dcdab0430165a4cdf698dd584)]:
  - @callstack/repack@5.0.6

## 5.0.5

### Patch Changes

- Updated dependencies [[`067b483`](https://github.com/callstack/repack/commit/067b4835f337e1f9edc20cb0e22e20c22726ae2e), [`de71a67`](https://github.com/callstack/repack/commit/de71a6746f9019cf48d9ce6b81968ea39cd12f20)]:
  - @callstack/repack@5.0.5

## 5.0.4

### Patch Changes

- Updated dependencies [[`89de28f`](https://github.com/callstack/repack/commit/89de28f60638f365cfaff196cc0e68053228326a), [`71f33b8`](https://github.com/callstack/repack/commit/71f33b86dd086daef4cd086510832b0313cf28d2)]:
  - @callstack/repack@5.0.4

## 5.0.3

### Patch Changes

- Updated dependencies [[`c2852df`](https://github.com/callstack/repack/commit/c2852dfb261b0321e7fb6a12bdfc6f1ef7e479d2), [`8e8aad6`](https://github.com/callstack/repack/commit/8e8aad6cfe0669ef01d7071e86a680a498e1b811), [`2f0835a`](https://github.com/callstack/repack/commit/2f0835a64740a570e1fb82c23d0a08fb789a7489)]:
  - @callstack/repack@5.0.3

## 5.0.2

### Patch Changes

- Updated dependencies [[`30d7330`](https://github.com/callstack/repack/commit/30d73301971ee27efabd7e8c8d9549dd94b38b69)]:
  - @callstack/repack@5.0.2

## 5.0.1

### Patch Changes

- Updated dependencies [[`dac01e4`](https://github.com/callstack/repack/commit/dac01e41d539f19fe9ab8800288eadb361444ed0), [`54fa1cd`](https://github.com/callstack/repack/commit/54fa1cdb0a2e09c8de476290beacedbf3a5f7d85), [`e08a805`](https://github.com/callstack/repack/commit/e08a805a2190d33fb605c5603759245ff9d965a2)]:
  - @callstack/repack@5.0.1

## 5.0.0

### Patch Changes

- [#1034](https://github.com/callstack/repack/pull/1034) [`405489a`](https://github.com/callstack/repack/commit/405489afdff0fab88c1f512c4d192bc1c75c4224) Thanks [@jbroma](https://github.com/jbroma)! - Fix reanimated plugin rule not picking up mjs and cjs files

- Updated dependencies [[`e12f63d`](https://github.com/callstack/repack/commit/e12f63d1ca1cc54f28015b390ea4cef92af429b1), [`c97da24`](https://github.com/callstack/repack/commit/c97da241876ec8dbe6c2d206590d697f429e86b4), [`9f4ad85`](https://github.com/callstack/repack/commit/9f4ad85648f02a127113e7c56d726a923cc0dc12), [`31d0e32`](https://github.com/callstack/repack/commit/31d0e32e6a4b9aa9d9d0fbd3f1ddd18e95a16757), [`2abcc60`](https://github.com/callstack/repack/commit/2abcc6060764501f6076bfb196e0b1e84f7af326), [`a87576b`](https://github.com/callstack/repack/commit/a87576b90e3dcad62d5f126ec22f7a867aab35ef), [`e937211`](https://github.com/callstack/repack/commit/e93721194e3d8eae64fa5da6f5e296378ad407e9), [`76738de`](https://github.com/callstack/repack/commit/76738de12fdf29f5af78aaa23f03337c33c7926a), [`abf190e`](https://github.com/callstack/repack/commit/abf190e7e2571b3ef66cba9d26dd65d1548e4ab7), [`f8af03c`](https://github.com/callstack/repack/commit/f8af03cd231c3d95a92099719d827e368f707b5c), [`2344162`](https://github.com/callstack/repack/commit/23441620335e91382dda01d0cc06278efede45cf), [`acdd0c8`](https://github.com/callstack/repack/commit/acdd0c801ab611a25164fce5302e20e61ae25292), [`46330d7`](https://github.com/callstack/repack/commit/46330d70db99a372046baf8ee4565e4a21e5b4f3), [`8f8928e`](https://github.com/callstack/repack/commit/8f8928ea9cd5b0713bfddb1e4c3e0df670e21000), [`05183a8`](https://github.com/callstack/repack/commit/05183a8644e4f1c0d7f8b9261192dcb72231c267), [`30fa495`](https://github.com/callstack/repack/commit/30fa4955008460fc94926a8d2cefb2efbd198cb5), [`9570c83`](https://github.com/callstack/repack/commit/9570c83918348a38f2fd01385755e9da0ef6fc08), [`1945e75`](https://github.com/callstack/repack/commit/1945e75eeb126f8d5bef318cf9571c420f7b3406), [`1953287`](https://github.com/callstack/repack/commit/19532876fb8bfbf271db552d983f12e5c26fc58a), [`18f2eef`](https://github.com/callstack/repack/commit/18f2eef7dbb2a79e709c1810c69a34b0a0fe9004), [`07d0566`](https://github.com/callstack/repack/commit/07d05663b9b758001e390635f75097b85a8b2436), [`bff2947`](https://github.com/callstack/repack/commit/bff2947dfad5dcd23d39dbdcfcb455529934d967), [`05183a8`](https://github.com/callstack/repack/commit/05183a8644e4f1c0d7f8b9261192dcb72231c267), [`efff0c2`](https://github.com/callstack/repack/commit/efff0c29801db04eddbbc8f3776cb3e56457f585), [`2e953c5`](https://github.com/callstack/repack/commit/2e953c56157dad3e131be25e2eeb93ddf60919ed), [`d8eb77e`](https://github.com/callstack/repack/commit/d8eb77e1ebade637d96e44a8b8f3bf0eaf00846b), [`97cd8e8`](https://github.com/callstack/repack/commit/97cd8e85146ad2dbc8110952c1447884a84194fc), [`07b2e20`](https://github.com/callstack/repack/commit/07b2e2059487f0b6962b05016e7f1453ba35c379), [`2cfd84f`](https://github.com/callstack/repack/commit/2cfd84f8bcf6e7c241aab3e24cde97e7e85afbc5), [`0e600d4`](https://github.com/callstack/repack/commit/0e600d4d8df577622ba8cbc49ff1ef80f257620d), [`495203d`](https://github.com/callstack/repack/commit/495203dc3a1d219aea623afe99912957d8f0e0a1), [`287991e`](https://github.com/callstack/repack/commit/287991eb002725f78c23aafe89131fcadb8edaf1), [`7af6d5b`](https://github.com/callstack/repack/commit/7af6d5bad8288ea58dd246243fe96439709cbe97), [`206d76f`](https://github.com/callstack/repack/commit/206d76f30a4858680839fa53b9f8a3a2070ed9f8), [`f801083`](https://github.com/callstack/repack/commit/f801083f7ba616e77fa77c1c6321875de6886388), [`e433584`](https://github.com/callstack/repack/commit/e4335840a4b1ed59affc89375988ba6a9db57891), [`b1a010a`](https://github.com/callstack/repack/commit/b1a010a7dd8af5612759e134249ae0587e42aef7), [`cdfdca4`](https://github.com/callstack/repack/commit/cdfdca4aa481020d4b2cbd260297e39984384d1c), [`580bf30`](https://github.com/callstack/repack/commit/580bf306ba9f9cd1d3dfed0227aad64abd1c3752), [`01d9583`](https://github.com/callstack/repack/commit/01d9583cada929a16b6d40c6476f0508847b0fff), [`617c501`](https://github.com/callstack/repack/commit/617c5018e1f2b0520f6f978b2c1440239196f662), [`7c9232c`](https://github.com/callstack/repack/commit/7c9232c0dfbd5ab35277262037bb8a356db448d8), [`ae89e38`](https://github.com/callstack/repack/commit/ae89e38fd13fab7c133f8e1c68bc7f02f5cdf04d), [`5e68814`](https://github.com/callstack/repack/commit/5e688146c2da861d5fcf0e647e0a1e386f38a4cf), [`de82bbf`](https://github.com/callstack/repack/commit/de82bbf232331666e7739adc8a5e69133dde2e3e), [`93f2c74`](https://github.com/callstack/repack/commit/93f2c745092ae83e31bc1ac9fe5c89a5b64c495f), [`90faeeb`](https://github.com/callstack/repack/commit/90faeeb7d6be9ddf5aa74c9552df01ec58d5372c), [`88474ea`](https://github.com/callstack/repack/commit/88474ea1d52267df6a7187c280b793f516ffdfb0), [`928a493`](https://github.com/callstack/repack/commit/928a493ead0f77cab7f1031e2df0b63f8ed65137), [`4e10aa6`](https://github.com/callstack/repack/commit/4e10aa6a0c198823bf1b682d9d2e87c39657ac65), [`d9d64ef`](https://github.com/callstack/repack/commit/d9d64ef6438e75086bd970cd600e936e46e7962f), [`8a90731`](https://github.com/callstack/repack/commit/8a9073146c6541ed374541b9bcf9ebe3c4f70e9a), [`3029ab6`](https://github.com/callstack/repack/commit/3029ab6d48312a51c19a257c11fcd02016a44af3), [`679bcd8`](https://github.com/callstack/repack/commit/679bcd8917aca587c36d550101e9dd9578e1e172), [`b1a010a`](https://github.com/callstack/repack/commit/b1a010a7dd8af5612759e134249ae0587e42aef7), [`1f470a1`](https://github.com/callstack/repack/commit/1f470a11e93f8af22badbafc47256db3a32ecac8), [`f119ab3`](https://github.com/callstack/repack/commit/f119ab3eb94eff9d2cc1aec8fcf9f835c3025abc), [`96915f8`](https://github.com/callstack/repack/commit/96915f80b08e474127271475d132644efeab4bee), [`3f22966`](https://github.com/callstack/repack/commit/3f22966db4ce43f89d7e544d1a24234ed117480d), [`f690120`](https://github.com/callstack/repack/commit/f69012062335824521a332233f0de6fae5d14ca2), [`3a68e15`](https://github.com/callstack/repack/commit/3a68e157a6a5e07dc2e0003ead02b8f965fd3d49), [`176324a`](https://github.com/callstack/repack/commit/176324a8d09d34dd1fbc68e0e227640834138f5a), [`153d1d4`](https://github.com/callstack/repack/commit/153d1d4513498a85ccc7303222455c3372108406), [`c29ba2f`](https://github.com/callstack/repack/commit/c29ba2f616328d34670f661336d3c43b4ca2ef3e), [`30fa495`](https://github.com/callstack/repack/commit/30fa4955008460fc94926a8d2cefb2efbd198cb5), [`919ffb8`](https://github.com/callstack/repack/commit/919ffb869588cef0eb120e5195d16952e0e45808), [`592fbe3`](https://github.com/callstack/repack/commit/592fbe3fe8eeeeb856d260c3106f5f6cd6eeaef8), [`c4a3235`](https://github.com/callstack/repack/commit/c4a32354feaccdfda8570b6a065dc6f7a6b9f6d0), [`3bfb690`](https://github.com/callstack/repack/commit/3bfb6909d7363787bbfd1584e1749b4ff516aa92), [`c36f778`](https://github.com/callstack/repack/commit/c36f77838d59f0692171f7114ac68fa11e4a3100), [`6ed9a6f`](https://github.com/callstack/repack/commit/6ed9a6fcb40ba946b39dfe1d302ad2ebf9dffacf), [`5a6ebdc`](https://github.com/callstack/repack/commit/5a6ebdcaf0687bd6da9d2907638cd219daabcf39), [`f600e07`](https://github.com/callstack/repack/commit/f600e075645c5f310abe67591cbdf11221944cba), [`8cf7cc3`](https://github.com/callstack/repack/commit/8cf7cc3622ad85cf093005c5c55c8dd63940a57b), [`9890400`](https://github.com/callstack/repack/commit/9890400fe5ac750698ceb3eaf72e0b3a86ae4a73), [`a7b557e`](https://github.com/callstack/repack/commit/a7b557ed162166d9bc152b06d8be3169a0a2a176), [`59d9d02`](https://github.com/callstack/repack/commit/59d9d02ecabf5caffa87c748aa0b92191d0f4e84), [`0be4198`](https://github.com/callstack/repack/commit/0be41980f2431d2a534e501062b10a08d3901f78), [`8301f5c`](https://github.com/callstack/repack/commit/8301f5c77d7e75c155cbb427b4ac380565e946f7), [`39f80b3`](https://github.com/callstack/repack/commit/39f80b3661a348b9d778f76af2848ed615582d23), [`a8560b9`](https://github.com/callstack/repack/commit/a8560b988cb2adfd8e23fcfdcdc783b860b07c8a), [`1bf1b1c`](https://github.com/callstack/repack/commit/1bf1b1cb830008167bce913745dade8186281608), [`aa3802f`](https://github.com/callstack/repack/commit/aa3802f8a9a06c3cbcaa932ea45cf27f2a523927), [`b455503`](https://github.com/callstack/repack/commit/b4555030b7827e14084db282accd138945d532c5), [`49b8ddf`](https://github.com/callstack/repack/commit/49b8ddf1e58f0e59e8801692249e2a24df37cdf4), [`df1d587`](https://github.com/callstack/repack/commit/df1d587115abb61a7168d02d04e451ee3f8066de), [`6421e0b`](https://github.com/callstack/repack/commit/6421e0b9b5a91116bad280bae9462f6974f66caa), [`cf42d14`](https://github.com/callstack/repack/commit/cf42d149ca1ccb8caae9085ab7710ff7b603a9d0), [`5aa009c`](https://github.com/callstack/repack/commit/5aa009c9ea1fada2572813effc0d88499a509c0f), [`3515dd6`](https://github.com/callstack/repack/commit/3515dd689f78f26215d4a4ee9b46a432fad1e8cc), [`44273d2`](https://github.com/callstack/repack/commit/44273d2d064ed91f6e6a4ce7dc8c56d8c7de1b88), [`daffbf7`](https://github.com/callstack/repack/commit/daffbf72088ba666d956e35a265546a89ee84f42), [`22d0e8f`](https://github.com/callstack/repack/commit/22d0e8faaeae221ace87f01a5fca639b4524fcbf)]:
  - @callstack/repack@5.0.0

## 5.0.0-rc.12

### Patch Changes

- Updated dependencies [[`4e10aa6`](https://github.com/callstack/repack/commit/4e10aa6a0c198823bf1b682d9d2e87c39657ac65)]:
  - @callstack/repack@5.0.0-rc.12

## 5.0.0-rc.11

### Patch Changes

- Updated dependencies [[`e12f63d`](https://github.com/callstack/repack/commit/e12f63d1ca1cc54f28015b390ea4cef92af429b1), [`05183a8`](https://github.com/callstack/repack/commit/05183a8644e4f1c0d7f8b9261192dcb72231c267), [`1945e75`](https://github.com/callstack/repack/commit/1945e75eeb126f8d5bef318cf9571c420f7b3406), [`1953287`](https://github.com/callstack/repack/commit/19532876fb8bfbf271db552d983f12e5c26fc58a), [`07d0566`](https://github.com/callstack/repack/commit/07d05663b9b758001e390635f75097b85a8b2436), [`bff2947`](https://github.com/callstack/repack/commit/bff2947dfad5dcd23d39dbdcfcb455529934d967), [`05183a8`](https://github.com/callstack/repack/commit/05183a8644e4f1c0d7f8b9261192dcb72231c267), [`97cd8e8`](https://github.com/callstack/repack/commit/97cd8e85146ad2dbc8110952c1447884a84194fc), [`07b2e20`](https://github.com/callstack/repack/commit/07b2e2059487f0b6962b05016e7f1453ba35c379), [`2cfd84f`](https://github.com/callstack/repack/commit/2cfd84f8bcf6e7c241aab3e24cde97e7e85afbc5), [`580bf30`](https://github.com/callstack/repack/commit/580bf306ba9f9cd1d3dfed0227aad64abd1c3752), [`01d9583`](https://github.com/callstack/repack/commit/01d9583cada929a16b6d40c6476f0508847b0fff), [`7c9232c`](https://github.com/callstack/repack/commit/7c9232c0dfbd5ab35277262037bb8a356db448d8), [`de82bbf`](https://github.com/callstack/repack/commit/de82bbf232331666e7739adc8a5e69133dde2e3e), [`88474ea`](https://github.com/callstack/repack/commit/88474ea1d52267df6a7187c280b793f516ffdfb0), [`928a493`](https://github.com/callstack/repack/commit/928a493ead0f77cab7f1031e2df0b63f8ed65137), [`1f470a1`](https://github.com/callstack/repack/commit/1f470a11e93f8af22badbafc47256db3a32ecac8), [`3f22966`](https://github.com/callstack/repack/commit/3f22966db4ce43f89d7e544d1a24234ed117480d), [`c29ba2f`](https://github.com/callstack/repack/commit/c29ba2f616328d34670f661336d3c43b4ca2ef3e), [`c36f778`](https://github.com/callstack/repack/commit/c36f77838d59f0692171f7114ac68fa11e4a3100), [`59d9d02`](https://github.com/callstack/repack/commit/59d9d02ecabf5caffa87c748aa0b92191d0f4e84), [`8301f5c`](https://github.com/callstack/repack/commit/8301f5c77d7e75c155cbb427b4ac380565e946f7), [`a8560b9`](https://github.com/callstack/repack/commit/a8560b988cb2adfd8e23fcfdcdc783b860b07c8a), [`1bf1b1c`](https://github.com/callstack/repack/commit/1bf1b1cb830008167bce913745dade8186281608), [`49b8ddf`](https://github.com/callstack/repack/commit/49b8ddf1e58f0e59e8801692249e2a24df37cdf4), [`22d0e8f`](https://github.com/callstack/repack/commit/22d0e8faaeae221ace87f01a5fca639b4524fcbf)]:
  - @callstack/repack@5.0.0-rc.11

## 5.0.0-rc.10

### Patch Changes

- Updated dependencies [[`3515dd6`](https://github.com/callstack/repack/commit/3515dd689f78f26215d4a4ee9b46a432fad1e8cc), [`44273d2`](https://github.com/callstack/repack/commit/44273d2d064ed91f6e6a4ce7dc8c56d8c7de1b88)]:
  - @callstack/repack@5.0.0-rc.10

## 5.0.0-rc.9

### Patch Changes

- Updated dependencies [[`3a68e15`](https://github.com/callstack/repack/commit/3a68e157a6a5e07dc2e0003ead02b8f965fd3d49), [`aa3802f`](https://github.com/callstack/repack/commit/aa3802f8a9a06c3cbcaa932ea45cf27f2a523927)]:
  - @callstack/repack@5.0.0-rc.9

## 5.0.0-rc.8

### Patch Changes

- Updated dependencies [[`2e953c5`](https://github.com/callstack/repack/commit/2e953c56157dad3e131be25e2eeb93ddf60919ed), [`919ffb8`](https://github.com/callstack/repack/commit/919ffb869588cef0eb120e5195d16952e0e45808)]:
  - @callstack/repack@5.0.0-rc.8

## 5.0.0-rc.7

### Patch Changes

- Updated dependencies [[`abf190e`](https://github.com/callstack/repack/commit/abf190e7e2571b3ef66cba9d26dd65d1548e4ab7), [`30fa495`](https://github.com/callstack/repack/commit/30fa4955008460fc94926a8d2cefb2efbd198cb5), [`0e600d4`](https://github.com/callstack/repack/commit/0e600d4d8df577622ba8cbc49ff1ef80f257620d), [`cdfdca4`](https://github.com/callstack/repack/commit/cdfdca4aa481020d4b2cbd260297e39984384d1c), [`93f2c74`](https://github.com/callstack/repack/commit/93f2c745092ae83e31bc1ac9fe5c89a5b64c495f), [`d9d64ef`](https://github.com/callstack/repack/commit/d9d64ef6438e75086bd970cd600e936e46e7962f), [`96915f8`](https://github.com/callstack/repack/commit/96915f80b08e474127271475d132644efeab4bee), [`153d1d4`](https://github.com/callstack/repack/commit/153d1d4513498a85ccc7303222455c3372108406), [`30fa495`](https://github.com/callstack/repack/commit/30fa4955008460fc94926a8d2cefb2efbd198cb5), [`3bfb690`](https://github.com/callstack/repack/commit/3bfb6909d7363787bbfd1584e1749b4ff516aa92), [`5aa009c`](https://github.com/callstack/repack/commit/5aa009c9ea1fada2572813effc0d88499a509c0f)]:
  - @callstack/repack@5.0.0-rc.7

## 5.0.0-rc.6

### Patch Changes

- Updated dependencies [[`9570c83`](https://github.com/callstack/repack/commit/9570c83918348a38f2fd01385755e9da0ef6fc08), [`d8eb77e`](https://github.com/callstack/repack/commit/d8eb77e1ebade637d96e44a8b8f3bf0eaf00846b), [`3029ab6`](https://github.com/callstack/repack/commit/3029ab6d48312a51c19a257c11fcd02016a44af3), [`6421e0b`](https://github.com/callstack/repack/commit/6421e0b9b5a91116bad280bae9462f6974f66caa)]:
  - @callstack/repack@5.0.0-rc.6

## 5.0.0-rc.5

### Patch Changes

- Updated dependencies [[`ae89e38`](https://github.com/callstack/repack/commit/ae89e38fd13fab7c133f8e1c68bc7f02f5cdf04d)]:
  - @callstack/repack@5.0.0-rc.5

## 5.0.0-rc.4

### Patch Changes

- Updated dependencies [[`18f2eef`](https://github.com/callstack/repack/commit/18f2eef7dbb2a79e709c1810c69a34b0a0fe9004), [`b1a010a`](https://github.com/callstack/repack/commit/b1a010a7dd8af5612759e134249ae0587e42aef7), [`617c501`](https://github.com/callstack/repack/commit/617c5018e1f2b0520f6f978b2c1440239196f662), [`b1a010a`](https://github.com/callstack/repack/commit/b1a010a7dd8af5612759e134249ae0587e42aef7), [`8cf7cc3`](https://github.com/callstack/repack/commit/8cf7cc3622ad85cf093005c5c55c8dd63940a57b)]:
  - @callstack/repack@5.0.0-rc.4

## 5.0.0-rc.3

### Patch Changes

- Updated dependencies [[`c97da24`](https://github.com/callstack/repack/commit/c97da241876ec8dbe6c2d206590d697f429e86b4), [`46330d7`](https://github.com/callstack/repack/commit/46330d70db99a372046baf8ee4565e4a21e5b4f3), [`287991e`](https://github.com/callstack/repack/commit/287991eb002725f78c23aafe89131fcadb8edaf1), [`592fbe3`](https://github.com/callstack/repack/commit/592fbe3fe8eeeeb856d260c3106f5f6cd6eeaef8), [`6ed9a6f`](https://github.com/callstack/repack/commit/6ed9a6fcb40ba946b39dfe1d302ad2ebf9dffacf), [`f600e07`](https://github.com/callstack/repack/commit/f600e075645c5f310abe67591cbdf11221944cba), [`9890400`](https://github.com/callstack/repack/commit/9890400fe5ac750698ceb3eaf72e0b3a86ae4a73), [`502527e`](https://github.com/callstack/repack/commit/502527e8c44990fb544ff500034dbdbd687c5d60), [`39f80b3`](https://github.com/callstack/repack/commit/39f80b3661a348b9d778f76af2848ed615582d23), [`daffbf7`](https://github.com/callstack/repack/commit/daffbf72088ba666d956e35a265546a89ee84f42)]:
  - @callstack/repack@5.0.0-rc.3
