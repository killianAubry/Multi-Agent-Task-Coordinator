import React from 'react' 

const divider = () => {
  return (
    <div className="flex w-full">
      <div className="card bg-base-300 rounded-box grid h-20 grow place-items-center">content</div>
      <div className="divider divider-horizontal">OR</div>
      <div className="card bg-base-300 rounded-box grid h-20 grow place-items-center">content</div>
    </div>
  )
}

export default divider